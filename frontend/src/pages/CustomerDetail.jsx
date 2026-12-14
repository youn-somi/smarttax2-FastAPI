import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

// [이슈해결] 거래처 상세 조회 화면 — 주소 경로의 거래처 번호(`id`)로 단건 정보를 불러와 화면에 보여 주고 수정 화면으로 이동시킴
function CustomerDetail() {
  // 서버에서 받아 온 거래처 상세 데이터 (불러오기 전에는 `null`)
  const [customer, setCustomer] = useState(null);

  // 현재 주소(`/customers/:id`)에 담긴 거래처 고유 번호
  const { id } = useParams();
  // 수정 화면(`/customers/:id/edit`) 등으로 이동하기 위한 화면 전환 도구
  const navigate = useNavigate();

  // [이슈해결] 거래처 번호(`id`)가 바뀔 때마다 저장된 로그인 토큰을 담아 상세 조회 API를 호출하고 응답 데이터를 상태에 반영함
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`/api/customers/${id}`, {
      method: "GET",
      headers: {
        Authorization: "Bearer " + token
      }
    })
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        setCustomer(data);
      });
  }, [id]);

  return (
    <div>
      <h1>고객 상세</h1>

      {/* [이슈해결] 데이터가 아직 도착하지 않았을 때 `null` 속성에 접근해 화면이 깨지는 것을 막기 위해 `customer`가 있을 때만 상세 영역을 그림 */}
      {customer && (
        <div>
          {customer.companyName}
          {/* [점검 포인트] 대표자명 필드명에 오타(`conName`)가 있어 실제 응답 키(`ceoName` 등)와 다르면 화면에 비어 보일 수 있으니 확인 필요 */}
          {customer.conName}
          {customer.businessNumber}
          {customer.phone}
          {customer.address}

          {/* 선택한 거래처의 수정 화면으로 이동 */}
          <button
            onClick={() => navigate(`/customers/${customer.id}/edit`)}
          >
            수정하기
          </button>
        </div>
      )}
    </div>
  );
}

export default CustomerDetail;
