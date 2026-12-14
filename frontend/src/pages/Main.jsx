import "./main.css";
import { useNavigate } from "react-router-dom";

// [이슈해결] 메인 대시보드 화면 — 좌측 사이드 메뉴와 중앙 기능 카드로 주요 업무 화면(세금계산서·부가세·고객·마이페이지)으로 이동하고 로그인/로그아웃 상태를 전환함
function Main() {
  // 메뉴 및 기능 카드 클릭 시 각 화면 경로로 이동하기 위한 화면 전환 도구
  const navigate = useNavigate();
  // 현재 저장된 로그인 토큰 여부 (로그아웃 버튼 노출 및 로그아웃 처리 분기에 사용)
  const token = localStorage.getItem("token")

  return (
    <div className="main-page">
      {/* 상단 헤더 */}
      <header className="main-header">
        <div className="header-logo">
          <div className="header-home">🏠</div>

          <div>
            <h1>SmartTax</h1>
            <span>세금계산서 관리</span>
          </div>
        </div>

        {/* 상단 문구 클릭 시 마이페이지(`/mypage`)로 바로 이동 */}
        <div
          className="header-user"
          onClick={() => navigate("/mypage")}
        >
          <span>SmartTax와 함께해요 ♡</span>
        </div>
      </header>

      {/* 전체 내용 */}
      <div className="main-content">
        {/* 왼쪽 사이드 메뉴 */}
        <aside className="side-menu">
          <div
            className="side-menu-item active"
            onClick={() => navigate("/main")}
          >
            <span className="side-icon">⌂</span>
            <span>홈</span>
          </div>

          <div className="side-menu-item" onClick={() => navigate("/invoice")}>
            <span className="side-icon">🧾</span>
            <span>세금계산서 등록</span>
          </div>

          <div
            className="side-menu-item"
            onClick={() => navigate("/invoice-list")}
          >
            <span className="side-icon">📋</span>
            <span>세금계산서 조회</span>
          </div>


          <div
            className="side-menu-item"
            onClick={() => navigate("/vat")}
          >
            <span className="side-icon">📊</span>
            <span>부가세 조회</span>
          </div>

          <div
            className="side-menu-item"
            onClick={() => navigate("/customers")}
          >
            <span className="side-icon">👥</span>
            <span>고객 관리</span>
          </div>

          <div
            className="side-menu-item"
            onClick={() => navigate("/mypage")}
          >
            <span className="side-icon">👤</span>
            <span>마이페이지</span>
          </div>

          <div className="side-line"></div>

          {/* [이슈해결] 로그인 토큰 유무에 따라 로그아웃/로그인 메뉴를 전환하고, 로그아웃 시 토큰 삭제와 `replace: true`로 뒤로 가기 시 인증 상태 혼선을 막음 */}
          <div
            className="side-menu-item logout-side"
            onClick={() => {
              if (token) {
                localStorage.removeItem("token")
                navigate("/login", { replace: true })

              } else {
                navigate("/login")
              }
            }}
          >
            <span className="side-icon">{token ? "🚪" : "🔑"}</span>
            <span>{token ? "로그아웃" : "로그인"} </span>
          </div>

          {/* 왼쪽 아래 일러스트 */}
          <div className="side-image-box">
            <img src="/images/login_left_illustration.png" alt="SmartTax" />
          </div>
        </aside>

        {/* 오른쪽 메인 콘텐츠 영역 */}
        <main className="main-body">
          {/* 환영 히어로 영역 */}
          <section className="main-hero">
            <div className="hero-text">
              <p className="hero-small">S M A R T T A X</p>

              <h2>
                쉽고 빠른
                <br />
                <strong>세금계산서 관리</strong>
              </h2>

              <p className="hero-description">
                SmartTax와 함께 세금계산서 업무를
                <br />더 쉽고 편하게 관리해보세요.
              </p>
            </div>

            <div className="hero-image">
              <img
                src="/images/login_left_illustration.png"
                alt="세금계산서 관리"
              />
            </div>
          </section>

          {/* 주요 기능 바로가기 카드 그리드 */}
          <section className="menu-grid">
            {/* 세금계산서 등록 */}
            <div
              className="feature-card register-card"
              onClick={() => navigate("/invoice")}
            >
              <div className="feature-icon">🧾</div>

              <h3>세금계산서 등록</h3>

              <p>
                새로운 세금계산서를
                <br />
                등록합니다.
              </p>

              <button>바로가기 →</button>
            </div>

            {/* 세금계산서 조회 */}
            <div
              className="feature-card search-card"
              onClick={() => navigate("/invoice-list")}
            >
              <div className="feature-icon">🔎</div>

              <h3>세금계산서 조회</h3>

              <p>
                등록된 세금계산서를
                <br />
                조회합니다.
              </p>

              <button>바로가기 →</button>
            </div>

            {/* 부가세 조회 */}
            <div
              className="feature-card vat-card"
              onClick={() => navigate("/vat")}
            >
              <div className="feature-icon">📊</div>
              <h3>부가세 조회</h3>
              <p>
                분기별 부가세 내역을
                <br />
                조회합니다.
              </p>

              <button>바로가기 → </button>
            </div>


            {/* 고객 목록 */}
            <div
              className="feature-card customer-menu-card"
              onClick={() => navigate("/customers")}
            >
              <div className="feature-icon">👥</div>

              <h3>고객 목록</h3>

              <p>
                등록된 고객을
                <br />
                조회합니다.
              </p>

              <button>바로가기 →</button>
            </div>


          </section>

          {/* 하단 안내 */}
          <div className="main-footer">
            <span className="footer-lightbulb">💡</span>

            <span>SmartTax는 쉽고 편리한 세금계산서 관리를 도와드립니다.</span>

            <span className="footer-right">SmartTax</span>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Main;
