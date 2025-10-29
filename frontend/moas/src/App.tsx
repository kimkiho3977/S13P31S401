import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Heart, Star, Terminal, TrendingUp, Zap, Sparkles } from 'lucide-react'
import { useState } from 'react'

function App() {
  const [name, setName] = useState('')
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl mb-4">
            <Sparkles className="size-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            ShadcnUI + Tailwind v4
          </h1>
          <p className="text-muted-foreground text-lg">
            pnpm + Vite + React + TypeScript
          </p>
          <div className="flex gap-2 justify-center flex-wrap">
            <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 border-0">React 19</Badge>
            <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 border-0">TypeScript</Badge>
            <Badge className="bg-gradient-to-r from-pink-500 to-pink-600 border-0">Tailwind v4</Badge>
          </div>
        </div>

        {/* Alert */}
        <Alert className="border-blue-200 bg-blue-50">
          <Terminal className="size-4 text-blue-600" />
          <AlertTitle className="text-blue-900">환영합니다!</AlertTitle>
          <AlertDescription className="text-blue-700">
            이 프로젝트는 최신 Tailwind v4와 ShadcnUI를 사용합니다.
          </AlertDescription>
        </Alert>

        {/* Buttons */}
        <Card className="border-blue-100 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardTitle className="text-blue-900">Button 컴포넌트</CardTitle>
            <CardDescription>다양한 스타일의 버튼 예제</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 pt-6">
            <Button className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">Default</Button>
            <Button className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700">Secondary</Button>
            <Button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700">Destructive</Button>
            <Button variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-50">Outline</Button>
            <Button variant="ghost" className="hover:bg-blue-100 hover:text-blue-700">Ghost</Button>
            <Button variant="link" className="text-blue-600">Link</Button>
            <Button size="sm" className="bg-gradient-to-r from-green-500 to-green-600">Small</Button>
            <Button size="lg" className="bg-gradient-to-r from-orange-500 to-orange-600">Large</Button>
            <Button size="icon" className="bg-gradient-to-r from-pink-500 to-pink-600">
              <Heart className="size-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Input & Counter */}
        <Card className="border-purple-100 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
            <CardTitle className="text-purple-900">Input & Counter</CardTitle>
            <CardDescription>입력 필드와 카운터 예제</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-purple-900">이름</label>
              <Input 
                placeholder="이름을 입력하세요" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-purple-200 focus-visible:ring-purple-500"
              />
              {name && (
                <p className="text-sm text-purple-600">
                  안녕하세요, <span className="font-bold text-purple-900">{name}</span>님!
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-purple-900">카운터</label>
              <div className="flex items-center gap-4">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setCount(count - 1)}
                  className="border-purple-300 text-purple-600 hover:bg-purple-50"
                >
                  -
                </Button>
                <span className="text-3xl font-bold w-16 text-center bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {count}
                </span>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={() => setCount(count + 1)}
                  className="border-purple-300 text-purple-600 hover:bg-purple-50"
                >
                  +
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="gap-2 bg-purple-50">
            <Button variant="outline" onClick={() => setCount(0)} className="border-purple-300 text-purple-600 hover:bg-purple-100">
              리셋
            </Button>
            <Button onClick={() => setCount(count + 10)} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
              +10
            </Button>
          </CardFooter>
        </Card>

        {/* Badge Examples */}
        <Card className="border-pink-100 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50">
            <CardTitle className="text-pink-900">Badge 컴포넌트</CardTitle>
            <CardDescription>상태 표시용 배지</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-6">
            <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 border-0">Default</Badge>
            <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 border-0">Secondary</Badge>
            <Badge className="bg-gradient-to-r from-gray-200 to-gray-300 text-gray-700 border-0">Outline</Badge>
            <Badge className="bg-gradient-to-r from-red-500 to-red-600 border-0">Destructive</Badge>
            <Badge className="gap-1 bg-gradient-to-r from-yellow-400 to-yellow-500 border-0 text-yellow-900">
              <Star className="size-3" />
              Star
            </Badge>
            <Badge className="gap-1 bg-gradient-to-r from-green-500 to-green-600 border-0">
              <TrendingUp className="size-3" />
              Trending
            </Badge>
          </CardContent>
        </Card>

        {/* Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:shadow-2xl transition-all border-blue-100 hover:scale-105">
            <CardHeader>
              <div className="size-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mb-2 shadow-lg">
                <Zap className="size-6 text-white" />
              </div>
              <CardTitle className="text-blue-900">빠른 속도</CardTitle>
              <CardDescription>
                Vite 기반의 초고속 개발 경험
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                HMR(Hot Module Replacement)로 즉각적인 피드백을 받으세요.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-2xl transition-all border-purple-100 hover:scale-105">
            <CardHeader>
              <div className="size-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center mb-2 shadow-lg">
                <Heart className="size-6 text-white" />
              </div>
              <CardTitle className="text-purple-900">타입 안정성</CardTitle>
              <CardDescription>
                TypeScript로 안전한 코드 작성
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                컴파일 타임에 에러를 미리 발견하세요.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-2xl transition-all border-pink-100 hover:scale-105">
            <CardHeader>
              <div className="size-12 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center mb-2 shadow-lg">
                <Star className="size-6 text-white" />
              </div>
              <CardTitle className="text-pink-900">모던 디자인</CardTitle>
              <CardDescription>
                Tailwind CSS v4의 최신 기능
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                빠르고 효율적인 스타일링을 경험하세요.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pt-8 border-t border-purple-200">
          <p className="flex items-center justify-center gap-2">
            Made with <Heart className="size-4 text-red-500 fill-red-500" /> using React + Vite + TypeScript + Tailwind v4 + ShadcnUI
          </p>
        </div>
      </div>
    </div>
  )
}

export default App