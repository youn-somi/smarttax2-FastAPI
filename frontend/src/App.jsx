import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Main from "./pages/Main";
import InvoiceList from "./pages/InvoiceList";
import Invoice from "./pages/Invoice";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import InvoiceDetail from "./pages/InvoiceDetail";
import CustomerList from "./pages/CustomerList";
import CustomerDetail from "./pages/CustomerDetail";
import CustomerEdit from "./pages/CustomerEdit";
import "./App.css";
import Customer from "./pages/Customer";
import MyPage from "./pages/MyPage";
import MyPageEdit from "./pages/MyPageEdit";
import Vat from "./pages/vat"
import FindPassword from "./pages/FindPassword";
// [점검 포인트] 실제 파일명이 `FindId.jsx`인지 `Findld.jsx`인지 대소문자·철자 일치 여부 확인 필요 (리눅스/배포 환경에서 대소문자 구분 오류 가능)
import FindId from "./pages/Findld";
import ProtectedRoute from "./ProtectedRoute";

// [이슈해결] 공통 홈 이동 버튼 — 메인 화면(`/main`)이 아닐 때만 띄워 하위 화면 어디서든 한 번에 대시보드로 복귀할 수 있게 함
function HomeButton() {
  const navigate = useNavigate();
  const location = useLocation();

  // 메인 대시보드 자체에서는 중복 홈 버튼이 보이지 않도록 숨김
  if (location.pathname === "/main") {
    return null;
  }

  return (
    <button
      className="home-button"
      onClick={() => navigate("/main")}
    >
      🏠
    </button>
  );
}

// [이슈해결] 최상위 라우팅·공통 UI 셸 — 로그인 보호가 필요한 주요 화면(`ProtectedRoute`)과 계정·세금계산서·거래처 경로를 한 곳에서 연결함
function App() {
  return (
    <>
      {/* 모든 화면 상단·고정 영역에서 메인 화면으로 돌아가는 공용 버튼 */}
      <HomeButton />

      <Routes>
        {/* 인증 없이 접근 가능한 로그인·회원가입·계정 찾기 경로 */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        {/* 로그인 토큰이 필요한 핵심 대시보드 및 목록 화면 */}
        <Route path="/main" element={
          <ProtectedRoute>
            <Main />
          </ProtectedRoute>} />

        <Route path="/invoice-list" element={
          <ProtectedRoute>
            <InvoiceList />
          </ProtectedRoute>
        } />

        {/* [이슈해결] 세금계산서 등록(`/invoice`)과 수정(`/invoice/:id/edit`)이 같은 `Invoice` 화면을 재사용해 `id` 유무로 신규/수정을 구분함 (참고: 보호 라우트 적용 여부도 확인 권장) */}
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/invoice/:id" element={<InvoiceDetail />} />
        <Route path="/invoice/:id/edit" element={<Invoice />} />

        {/* 거래처 목록 및 상세·수정·신규 등록 경로 */}
        <Route path="/customers" element={
          <ProtectedRoute>
            <CustomerList />
          </ProtectedRoute>
        } />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/customers/:id/edit" element={<CustomerEdit />} />
        <Route path="/customers/new" element={<Customer />} />
        {/* 마이페이지 조회·수정 및 부가세 조회 경로 */}
        <Route path="/mypage" element={
          <ProtectedRoute>
            <MyPage />
          </ProtectedRoute>
        } />
        <Route path="/mypage/edit" element={<MyPageEdit />} />
        {/* [점검 포인트] 실제 파일명이 `Vat.jsx`인지 `vat.jsx`인지 대소문자 일치 여부 확인 필요 */}
        <Route path="/vat" element={
          <ProtectedRoute>
            <Vat />
          </ProtectedRoute>
        } />
        {/* [점검 포인트] 상단에 `/login` 라우트가 이미 선언되어 있으므로 하단 중복 `<Route path="/login">` 정리 여부 확인 필요 */}
        <Route path="/login" element={<Login />} />
        <Route path="/find-password" element={<FindPassword />} />
        <Route path="/find-id" element={<FindId />} />
      </Routes>
    </>
  );
}

export default App;
