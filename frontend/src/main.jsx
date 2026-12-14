import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from "react-router-dom";

// [이슈해결] 프론트엔드 앱 시작점 — HTML의 `#root` 요소에 React 트리를 연결하고, 전역 스타일(`index.css`)과 주소 기반 라우팅(`BrowserRouter`)을 활성화함
createRoot(document.getElementById('root')).render(
  // [이슈해결] 개발 중 잠재적 부작용·안전하지 않은 라이프사이클 사용을 미리 잡아내기 위해 `StrictMode`로 감쌈
  <StrictMode>
    {/* [이슈해결] 앱 전체에서 URL 경로(`useNavigate`, `useLocation`, `<Routes>`)를 쓸 수 있도록 최상위 라우터 컨텍스트를 제공함 */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
