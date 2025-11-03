// // Web3Auth 로그인 로직을 훅으로 분리
// // 지갑 연결, 서명, 로그아웃 관리

// import { useState, useEffect } from 'react'
// // import { Web3Auth } from '@web3auth/modal'
// // import { CHAIN_NAMESPACES } from '@web3auth/base'

// const clientId = import.meta.env.VITE_WEB3AUTH_CLIENT_ID

// const web3auth = new Web3Auth({
//   clientId,
//   web3AuthNetwork: 'testnet',
//   chainConfig: {
//     chainNamespace: CHAIN_NAMESPACES.EIP155,
//     chainId: '0x1',
//     rpcTarget: 'https://rpc.ankr.com/eth',
//   },
// })

// export const useWeb3Auth = () => {
//   const [provider, setProvider] = useState<any>(null)
//   const [loggedIn, setLoggedIn] = useState(false)
//   const [address, setAddress] = useState<string>('')
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     init()
//   }, [])

//   const init = async () => {
//     try {
//       await web3auth.initModal()
//       setProvider(web3auth.provider)

//       if (web3auth.connected) {
//         setLoggedIn(true)
//         // 지갑 주소 가져오기 로직
//       }
//     } catch (error) {
//       console.error('Web3Auth init error:', error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const login = async () => {
//     try {
//       const web3authProvider = await web3auth.connect()
//       setProvider(web3authProvider)
//       setLoggedIn(true)
      
//       // 지갑 주소 추출 로직
//       // const accounts = await getAccounts()
//       // setAddress(accounts[0])
      
//       return web3authProvider
//     } catch (error) {
//       console.error('Login failed:', error)
//       throw error
//     }
//   }

//   const logout = async () => {
//     try {
//       await web3auth.logout()
//       setProvider(null)
//       setLoggedIn(false)
//       setAddress('')
//     } catch (error) {
//       console.error('Logout failed:', error)
//     }
//   }

//   const getUserInfo = async () => {
//     if (!web3auth.connected) return null
//     return await web3auth.getUserInfo()
//   }

//   return {
//     provider,
//     loggedIn,
//     address,
//     loading,
//     login,
//     logout,
//     getUserInfo,
//   }
// }