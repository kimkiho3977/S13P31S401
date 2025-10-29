import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Heart, Star, Terminal, TrendingUp, Zap } from 'lucide-react'
import { useState } from 'react'

function App() {
  const [name, setName] = useState('')
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen bg-[var(--color-background)] p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold tracking-tight">
            ShadcnUI + Tailwind v4
          </h1>
          <p className="text-[var(--color-muted-foreground)] text-lg">
            pnpm + Vite + React + TypeScript
          </p>
          <div className="flex gap-2 justify-center flex-wrap">
            <Badge>React 18</Badge>
            <Badge variant="secondary">TypeScript</Badge>
            <Badge variant="outline">Tailwind v4</Badge>
          </div>
        </div>

        {/* Alert */}
        <Alert>
          <Terminal className="h-4 w-4" />
          <AlertTitle>환영합니다!</AlertTitle>
          <AlertDescription>
            이 프로젝트는 최신 Tailwind v4와 ShadcnUI를 사용합니다.
          </AlertDescription>
        </Alert>

        {/* Buttons */}
        <Card>
          <CardHeader>
            <CardTitle>Button 컴포넌트</CardTitle>
            <CardDescription>다양한 스타일의 버튼 예제</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button size="icon">
              <Heart className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Input & Counter */}
        <Card>
          <CardHeader>
            <CardTitle>Input & Counter</CardTitle>
            <CardDescription>입력 필드와 카운터 예제</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">이름</label>
              <Input 
                placeholder="이름을 입력하세요" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {name && (
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  안녕하세요, <span className="font-bold text-[var(--color-foreground)]">{name}</span>님!
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">카운터</label>
              <div className="flex items-center gap-4">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setCount(count - 1)}
                >
                  -
                </Button>
                <span className="text-3xl font-bold w-16 text-center">
                  {count}
                </span>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setCount(count + 1)}
                >
                  +
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="gap-2">
            <Button variant="secondary" onClick={() => setCount(0)}>
              리셋
            </Button>
            <Button onClick={() => setCount(count + 10)}>
              +10
            </Button>
          </CardFooter>
        </Card>

        {/* Badge Examples */}
        <Card>
          <CardHeader>
            <CardTitle>Badge 컴포넌트</CardTitle>
            <CardDescription>상태 표시용 배지</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge className="gap-1">
              <Star className="h-3 w-3" />
              Star
            </Badge>
            <Badge className="gap-1" variant="secondary">
              <TrendingUp className="h-3 w-3" />
              Trending
            </Badge>
          </CardContent>
        </Card>

        {/* Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-[var(--color-primary)] flex items-center justify-center mb-2">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <CardTitle>빠른 속도</CardTitle>
              <CardDescription>
                Vite 기반의 초고속 개발 경험
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--color-muted-foreground)]">
                HMR(Hot Module Replacement)로 즉각적인 피드백을 받으세요.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-[var(--color-secondary)] flex items-center justify-center mb-2">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <CardTitle>타입 안정성</CardTitle>
              <CardDescription>
                TypeScript로 안전한 코드 작성
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--color-muted-foreground)]">
                컴파일 타임에 에러를 미리 발견하세요.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-[var(--color-primary)] flex items-center justify-center mb-2">
                <Star className="h-6 w-6 text-white" />
              </div>
              <CardTitle>모던 디자인</CardTitle>
              <CardDescription>
                Tailwind CSS v4의 최신 기능
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--color-muted-foreground)]">
                빠르고 효율적인 스타일링을 경험하세요.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-[var(--color-muted-foreground)] pt-8 border-t border-[var(--color-border)]">
          <p>Made with ❤️ using React + Vite + TypeScript + Tailwind v4 + ShadcnUI</p>
        </div>
      </div>
    </div>
  )
}

export default App