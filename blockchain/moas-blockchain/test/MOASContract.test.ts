import {
  loadFixture,
} from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";
import type { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
// TypeChain으로 생성된 타입을 임포트합니다.
import type { MOASContract, MOASForwarder } from "../typechain-types";
import type { Domain } from "ethers";

// --- EIP-712 헬퍼 함수 ---

/**
 * MOASContract의 EIP-712 도메인 정보를 가져옵니다.
 */
async function getMOASContractDomain(
  contract: MOASContract
): Promise<Domain> {
  // const chainId = (await ethers.provider.getNetwork()).chainId;
  const chainId = 31337n; // 
  return {
    name: "MOASContract", // 컨트랙트 생성자에 정의된 이름
    version: "1", // 컨트랙트 생성자에 정의된 버전
    chainId: chainId,
    verifyingContract: await contract.getAddress(),
  };
}

/**
 * MOASContract.createContract에 사용될 서명 타입을 정의합니다.
 */
const eip712Types = {
  ContractSignature: [
    { name: "tokenId", type: "uint256" },
    { name: "leader", type: "address" },
    { name: "artist", type: "address" },
  ],
};

/**
 * EIP-712 서명을 생성합니다.
 * @param domain EIP-712 도메인
 * @param tokenId 서명할 토큰 ID
 * @param leader 리더 Signer
 * @param artist 아티스트 Signer
 * @param signer 서명을 수행할 주체 (leader 또는 artist)
 */
async function signContractSignature(
  domain: Domain,
  tokenId: number,
  leader: SignerWithAddress,
  artist: SignerWithAddress,
  signer: SignerWithAddress // 서명자
): Promise<string> {
  const value = {
    tokenId: tokenId,
    leader: leader.address,
    artist: artist.address,
  };
  return signer.signTypedData(domain, eip712Types, value);
}

// --- ERC-2771 헬퍼 함수 (OZ 5.0 호환) ---

/**
 * MOASForwarder(OZ 5.0)를 위한 EIP-712 ForwardRequest 서명을 생성합니다.
 */
async function createForwarderRequest(
  forwarder: MOASForwarder,
  targetContract: MOASContract,
  signer: SignerWithAddress, // 실제 호출자 (e.g., server)
  functionName: string,
  args: any[]
) {
  const chainId = 31337n; // 
  const targetInterface = targetContract.interface;

  // 1. 컨트랙트를 호출할 데이터(calldata) 인코딩
  const data = targetInterface.encodeFunctionData(functionName, args);

  // 2. Forwarder의 EIP-712 도메인
  const domain = {
    name: "MOASForwarder", // Forwarder 생성자에 정의된 이름
    version: "1", // OpenZeppelin 기본값 (MOASForwarder.sol 생성자에 따름)
    chainId: chainId,
    verifyingContract: await forwarder.getAddress(),
  };

  // 3. ForwardRequest 타입 (OZ 5.0 서명 데이터 기준: nonce, deadline 포함)
  const types_for_signing = {
    ForwardRequest: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "gas", type: "uint256" },
      { name: "nonce", type: "uint256" }, // 
      { name: "deadline", type: "uint48" },
      { name: "data", type: "bytes" },
    ],
  };

  // 4. 서명할 값 (deadline, nonce 추가)
  const latestBlock = await ethers.provider.getBlock("latest");
  if (!latestBlock) {
    throw new Error("Failed to get latest block");
  }
  const deadline = latestBlock.timestamp + 3600; // 1시간 후
  const nonce = await forwarder.nonces(signer.address); // 

  const value_to_sign = {
    from: signer.address,
    to: await targetContract.getAddress(),
    value: 0n,
    gas: 1000000n,
    nonce: nonce, // 
    deadline: deadline,
    data: data,
  };

  // 5. 서버(signer)가 요청에 서명
  const signature = await signer.signTypedData(domain, types_for_signing, value_to_sign);

  // 6. execute()에 전달할 최종 요청 객체 (signature 포함)
  const execute_request = {
    ...value_to_sign, // from, to, value, gas, nonce, deadline, data
    signature: signature,
  };

  // 단일 요청 객체 반환
  return { request: execute_request };
}


// --- 🧪 테스트 스위트 ---

describe("MOASContract", function () {
  // 테스트에서 사용할 공통 변수 (Enum 값)
  const Status = {
    Active: 0n,
    Completed: 1n,
    Canceled: 2n,
  };

  /**
   * 테스트 환경을 설정하는 Fixture
   */
  async function deployContractsFixture() {
    // 1. 테스트 계정 설정
    const [owner, server, leader, artist, otherUser]: SignerWithAddress[] =
      await ethers.getSigners();

    // 2. MOASForwarder 배포
    const ForwarderFactory =
      await ethers.getContractFactory("MOASForwarder");
    const forwarder = await ForwarderFactory.deploy();
    await forwarder.waitForDeployment();

    // 3. MOASContract 배포 (Forwarder 주소 전달)
    const ContractFactory =
      await ethers.getContractFactory("MOASContract");
    const moasContract = await ContractFactory.deploy(
      await forwarder.getAddress()
    );
    await moasContract.waitForDeployment();

    // 4. SERVER_ROLE 부여 (owner가 server에게)
    const SERVER_ROLE = await moasContract.SERVER_ROLE();
    await moasContract
      .connect(owner)
      .grantRole(SERVER_ROLE, server.address);

    // 5. EIP-712 도메인 정보 (MOASContract용)
    const domain = await getMOASContractDomain(moasContract);

    return {
      moasContract,
      forwarder,
      owner,
      server,
      leader,
      artist,
      otherUser,
      domain,
      SERVER_ROLE,
    };
  }

  // --- 테스트 케이스 ---

  describe("배포 (Deployment)", function () {
    it("관리자(owner)에게 DEFAULT_ADMIN_ROLE과 SERVER_ROLE이 있어야 합니다", async function () {
      const { moasContract, owner, SERVER_ROLE } = await loadFixture(
        deployContractsFixture
      );
      const DEFAULT_ADMIN_ROLE =
        await moasContract.DEFAULT_ADMIN_ROLE();
      expect(await moasContract.hasRole(DEFAULT_ADMIN_ROLE, owner.address))
        .to.be.true;
      expect(await moasContract.hasRole(SERVER_ROLE, owner.address)).to.be
        .true;
    });

    it("배포 시 등록한 Forwarder를 신뢰해야 합니다", async function () {
      const { moasContract, forwarder } = await loadFixture(
        deployContractsFixture
      );
      expect(
        await moasContract.isTrustedForwarder(await forwarder.getAddress())
      ).to.be.true;
    });
  });

  describe("createContract (계약 생성 및 서명 검증)", function () {
    // _idCounter가 0에서 시작하므로 ++_idCounter는 1이 됨
    const tokenId = 1;
    const tokenURI = "ipfs://QmW...example";

    it("✅ [성공] 유효한 양측 서명이 있으면 서버가 계약을 생성할 수 있어야 합니다", async function () {
      const { moasContract, server, leader, artist, domain } =
        await loadFixture(deployContractsFixture);

      // 1. 양측 서명 생성
      const sigLeader = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        leader // 리더가 서명
      );
      const sigArtist = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        artist // 아티스트가 서명
      );

      // 2. 서버가 createContract 호출
      const tx = await moasContract
        .connect(server)
        .createContract(
          leader.address,
          artist.address,
          tokenURI,
          sigLeader,
          sigArtist
        );

      // 3. 상태 검증
      // 3a. 토큰 발행 확인 (ERC-1155)
      expect(await moasContract.balanceOf(leader.address, tokenId)).to.equal(1);
      expect(await moasContract.balanceOf(artist.address, tokenId)).to.equal(1);
      expect(await moasContract.uri(tokenId)).to.equal(tokenURI);

      // 3b. 계약 상태 확인
      expect(await moasContract.contractStatus(tokenId)).to.equal(Status.Active);
      expect(await moasContract.projectLeader(tokenId)).to.equal(
        leader.address
      );
      expect(await moasContract.artist(tokenId)).to.equal(artist.address);

      // 4. 이벤트 검증
      await expect(tx)
        .to.emit(moasContract, "ContractCreated")
        .withArgs(tokenId, leader.address, artist.address);
    });

    it("❌ [실패] 리더의 서명이 유효하지 않으면 실패해야 합니다", async function () {
      const { moasContract, server, leader, artist, otherUser, domain } =
        await loadFixture(deployContractsFixture);

      // 'otherUser'가 리더 행세를 하며 서명
      const sigLeaderInvalid = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        otherUser
      );
      const sigArtist = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        artist
      );

      await expect(
        moasContract
          .connect(server)
          .createContract(
            leader.address,
            artist.address,
            tokenURI,
            sigLeaderInvalid,
            sigArtist
          )
      ).to.be.revertedWith("Invalid leader signature");
    });

    it("❌ [실패] 아티스트의 서명이 유효하지 않으면 실패해야 합니다", async function () {
      const { moasContract, server, leader, artist, otherUser, domain } =
        await loadFixture(deployContractsFixture);

      const sigLeader = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        leader
      );
      // 'otherUser'가 아티스트 행세를 하며 서명
      const sigArtistInvalid = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        otherUser
      );

      await expect(
        moasContract
          .connect(server)
          .createContract(
            leader.address,
            artist.address,
            tokenURI,
            sigLeader,
            sigArtistInvalid
          )
      ).to.be.revertedWith("Invalid artist signature");
    });

    it("❌ [실패] 서명된 tokenId와 생성될 tokenId가 다르면 실패해야 합니다", async function () {
      const { moasContract, server, leader, artist, domain } =
        await loadFixture(deployContractsFixture);
      
      const generatedTokenId = 1; // 컨트랙트가 생성할 ID
      const signedTokenId = 2; // 서명에 사용한 ID (잘못됨)

      const sigLeader = await signContractSignature(
        domain,
        signedTokenId,
        leader,
        artist,
        leader
      );
      const sigArtist = await signContractSignature(
        domain,
        signedTokenId,
        leader,
        artist,
        artist
      );

      // createContract는 내부적으로 ID 1을 생성하지만, 서명은 ID 2 기준이므로
      // _verifySignatures(1, ...)에서 해시 불일치로 실패합니다.
      await expect(
        moasContract
          .connect(server)
          .createContract(
            leader.address,
            artist.address,
            tokenURI,
            sigLeader,
            sigArtist
          )
      ).to.be.revertedWith("Invalid leader signature"); // (해시 불일치)
    });
  });

  describe("계약 상태 변경 (update/cancel)", function () {
    const tokenId = 1;
    let fixture: Awaited<ReturnType<typeof deployContractsFixture>>;

    // 상태 변경 테스트 전에 항상 계약을 1개 생성
    beforeEach(async function () {
      fixture = await loadFixture(deployContractsFixture);
      const { moasContract, server, leader, artist, domain } = fixture;
      const sigLeader = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        leader
      );
      const sigArtist = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        artist
      );
      await moasContract
        .connect(server)
        .createContract(
          leader.address,
          artist.address,
          "ipfs://...",
          sigLeader,
          sigArtist
        );
    });

    it("✅ [성공] 서버가 상태를 'Completed'로 변경할 수 있어야 합니다", async function () {
      const { moasContract, server } = fixture;

      const tx = await moasContract
        .connect(server)
        .updateContractStatus(tokenId, Status.Completed);

      expect(await moasContract.contractStatus(tokenId)).to.equal(
        Status.Completed
      );
      await expect(tx)
        .to.emit(moasContract, "ContractStatusUpdated")
        .withArgs(tokenId, Status.Completed);
    });

    it("❌ [실패] updateContractStatus로 'Canceled' 상태 변경은 실패해야 합니다", async function () {
      const { moasContract, server } = fixture;

      await expect(
        moasContract.connect(server).updateContractStatus(tokenId, Status.Canceled)
      ).to.be.revertedWith("Use cancelContract function to cancel");
    });

    it("✅ [성공] 서버가 'cancelContract'로 계약을 취소하고 토큰을 소각해야 합니다", async function () {
      const { moasContract, server, leader, artist } = fixture;

      // 소각 전 잔액 확인
      expect(await moasContract.balanceOf(leader.address, tokenId)).to.equal(1);
      expect(await moasContract.balanceOf(artist.address, tokenId)).to.equal(1);

      // 취소 실행
      const tx = await moasContract.connect(server).cancelContract(tokenId);

      // 소각 후 잔액 확인
      expect(await moasContract.balanceOf(leader.address, tokenId)).to.equal(0);
      expect(await moasContract.balanceOf(artist.address, tokenId)).to.equal(0);

      // 상태 확인
      expect(await moasContract.contractStatus(tokenId)).to.equal(
        Status.Canceled
      );

      // 이벤트 확인
      await expect(tx)
        .to.emit(moasContract, "ContractStatusUpdated")
        .withArgs(tokenId, Status.Canceled);
      await expect(tx)
        .to.emit(moasContract, "ContractCanceled")
        .withArgs(tokenId);
    });
  });

  describe("권한 제어 (Access Control)", function () {
    it("❌ [실패] 서버(SERVER_ROLE)가 아닌 사용자가 createContract 호출 시 실패해야 합니다", async function () {
      const { moasContract, otherUser, leader, artist, domain, SERVER_ROLE } =
        await loadFixture(deployContractsFixture);
      const tokenId = 1;

      // 서명 자체는 유효하더라도
      const sigLeader = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        leader
      );
      const sigArtist = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        artist
      );

      // 'otherUser'가 호출
      await expect(
        moasContract
          .connect(otherUser)
          .createContract(
            leader.address,
            artist.address,
            "ipfs://...",
            sigLeader,
            sigArtist
          )
      ).to.be.revertedWithCustomError(
          moasContract, 
          "AccessControlUnauthorizedAccount"
      ).withArgs(otherUser.address, SERVER_ROLE);
    });

    it("❌ [실패] 서버가 아닌 사용자가 updateContractStatus 호출 시 실패해야 합니다", async function () {
      const { moasContract, otherUser } = await loadFixture(
        deployContractsFixture
      );
      await expect(
        moasContract.connect(otherUser).updateContractStatus(1, Status.Completed)
      ).to.be.revertedWithCustomError(
          moasContract, 
          "AccessControlUnauthorizedAccount"
      );
    });

    it("❌ [실패] 서버가 아닌 사용자가 cancelContract 호출 시 실패해야 합니다", async function () {
      const { moasContract, otherUser } = await loadFixture(
        deployContractsFixture
      );
      await expect(
        moasContract.connect(otherUser).cancelContract(1)
      ).to.be.revertedWithCustomError(
          moasContract, 
          "AccessControlUnauthorizedAccount"
      );
    });
  });

  describe("양도 불가능 (Non-Transferrable)", function () {
    const tokenId = 1;
    let fixture: Awaited<ReturnType<typeof deployContractsFixture>>;

    beforeEach(async function () {
      // 계약 생성
      fixture = await loadFixture(deployContractsFixture);
      const { moasContract, server, leader, artist, domain } = fixture;
      const sigLeader = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        leader
      );
      const sigArtist = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        artist
      );
      await moasContract
        .connect(server)
        .createContract(
          leader.address,
          artist.address,
          "ipfs://...",
          sigLeader,
          sigArtist
        );
    });

    it("❌ [실패] 아티스트가 다른 사람에게 토큰을 전송(safeTransferFrom)하려 하면 실패해야 합니다", async function () {
      const { moasContract, artist, otherUser } = fixture;
      await expect(
        moasContract
          .connect(artist)
          .safeTransferFrom(
            artist.address,
            otherUser.address,
            tokenId,
            1,
            "0x"
          )
      ).to.be.revertedWith("Tokens are non-transferrable");
    });

    it("❌ [실패] 리더가 다른 사람에게 토큰을 전송(safeBatchTransferFrom)하려 하면 실패해야 합니다", async function () {
      const { moasContract, leader, otherUser } = fixture;
      await expect(
        moasContract
          .connect(leader)
          .safeBatchTransferFrom(
            leader.address,
            otherUser.address,
            [tokenId],
            [1],
            "0x"
          )
      ).to.be.revertedWith("Tokens are non-transferrable");
    });
  });

  describe("ERC-2771 (가스비 대납)", function () {
    const tokenId = 1;

    it("✅ [성공] Forwarder를 통해 createContract를 호출해도 정상적으로 작동해야 합니다", async function () {
      // otherUser도 여기서 한번에 로드합니다.
      const { moasContract, forwarder, server, leader, artist, domain, otherUser } =
        await loadFixture(deployContractsFixture);

      // 1. 내부 EIP-712 서명 (리더, 아티스트)
      const sigLeader = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        leader
      );
      const sigArtist = await signContractSignature(
        domain,
        tokenId,
        leader,
        artist,
        artist
      );

      // 2. 서버(server)가 서명할 ForwardRequest 데이터 생성 (OZ 5.0)
      const { request } = await createForwarderRequest(
        forwarder,
        moasContract,
        server, // 'from' 주소 (실제 _msgSender가 되어야 할 주소)
        "createContract",
        [leader.address, artist.address, "ipfs://...", sigLeader, sigArtist]
      );

      // 3. 가스비를 내는 'otherUser'가 Forwarder의 execute 함수 호출
      const tx = await forwarder.connect(otherUser).execute(request);
      await expect(tx).to.not.be.reverted;

      // 4. 검증
      // MOASContract는 'otherUser'가 아닌 'server'가 호출한 것으로 인식해야 함
      expect(await moasContract.balanceOf(leader.address, tokenId)).to.equal(1);
      expect(await moasContract.balanceOf(artist.address, tokenId)).to.equal(1);
      await expect(tx)
        .to.emit(moasContract, "ContractCreated")
        .withArgs(tokenId, leader.address, artist.address);
    });
  });
});

