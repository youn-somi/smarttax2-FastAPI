import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./CustomerEdit.css";

// [이슈해결] 거래처 정보 수정 화면 — 기존 거래처 정보를 불러와 입력칸에 채우고, 수정 내용을 인증 토큰과 함께 서버에 반영함
function CustomerEdit() {

    // 주소 경로(`/customers/:id/edit`)에서 꺼낸 수정 대상 거래처 고유 번호
    const { id } = useParams();
    // 저장 완료 또는 취소 시 거래처 목록 화면(`/customers`)으로 이동하는 도구
    const navigate = useNavigate();

    // 수정 폼 입력값 상태들
    const [companyName, setCompanyName] = useState("");
    const [ceoName, setCeoName] = useState("");
    const [businessNumber, setBusinessNumber] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");

    // [이슈해결] 대상 거래처 번호(`id`)가 바뀔 때마다 기존 정보를 불러와 빈 값(`""`) 폴백과 함께 입력칸에 미리 채워 둠
    useEffect(() => {

        async function getCustomer() {

            try {

                const token = localStorage.getItem("token");

                const response = await axios.get(
                    "/api/customers/" + id,
                    {
                        headers: {
                            Authorization: "Bearer " + token
                        }
                    }
                );

                // 응답 필드가 비어 있어도 입력칸 상태가 `undefined`로 바뀌지 않게 빈 문자열로 대체
                setCompanyName(response.data.companyName || "");
                setCeoName(response.data.ceoName || "");
                setBusinessNumber(response.data.businessNumber || "");
                setPhone(response.data.phone || "");
                setAddress(response.data.address || "");

            } catch (error) {

                console.log("고객 조회 실패:", error);

            }
        }

        getCustomer();

    }, [id]);


    // 카카오 주소찾기 — 선택한 주소가 도로명(`R`)이면 도로명 주소를, 아니면 지번 주소를 주소 입력란에 반영 (참고: 스크립트 미로딩 방어가 필요한지 점검 권장)
    function findAddress() {

        new window.kakao.Postcode({

            oncomplete: function (data) {

                let selectedAddress = "";

                if (data.userSelectedType === "R") {

                    selectedAddress = data.roadAddress;

                } else {

                    selectedAddress = data.jibunAddress;

                }

                setAddress(selectedAddress);
            }

        }).open();
    }


    // [이슈해결] 수정 저장 — 로그인 토큰을 헤더에 담아 수정된 거래처 정보를 PUT으로 전송하고 목록 화면으로 이동함 (참고: 백엔드 `updateCustomer`가 이메일·담당자명도 덮어쓰는지 확인 필요)
    async function updateCustomer() {

        try {

            const token = localStorage.getItem("token");

            await axios.put(
                "/api/customers/" + id,
                {
                    companyName: companyName,
                    ceoName: ceoName,
                    businessNumber: businessNumber,
                    phone: phone,
                    address: address
                },
                {
                    headers: {
                        Authorization: "Bearer " + token
                    }
                }
            );

            navigate("/customers");

        } catch (error) {

            console.log("고객 수정 실패:", error);
            alert("고객 수정 중 오류가 발생했습니다.");

        }
    }


    return (

        <div className="customer-edit-page">

            <div className="customer-edit-card">

                <p className="customer-edit-small-title">
                    SMART TAX
                </p>

                <h1>
                    고객 수정
                </h1>

                <p className="customer-edit-subtitle">
                    고객 정보를 수정하세요.
                </p>


                <div className="customer-edit-form">


                    <div className="customer-edit-group">

                        <label>
                            회사명
                        </label>

                        <input
                            type="text"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                        />

                    </div>


                    <div className="customer-edit-group">

                        <label>
                            대표자명
                        </label>

                        <input
                            type="text"
                            value={ceoName}
                            onChange={(e) => setCeoName(e.target.value)}
                        />

                    </div>


                    <div className="customer-edit-group">

                        <label>
                            사업자번호
                        </label>

                        <input
                            type="text"
                            value={businessNumber}
                            onChange={(e) => setBusinessNumber(e.target.value)}
                        />

                    </div>


                    <div className="customer-edit-group">

                        <label>
                            전화번호
                        </label>

                        <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />

                    </div>


                    <div className="customer-edit-group full">

                        <label>
                            주소
                        </label>

                        <div className="address-row">

                            <input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />

                            {/* 주소 검색 팝업 열기 */}
                            <button
                                type="button"
                                className="address-search-button"
                                onClick={findAddress}
                            >
                                주소 찾기
                            </button>

                        </div>

                    </div>


                </div>


                <div className="customer-edit-actions">

                    {/* 변경 사항 저장 요청 */}
                    <button
                        type="button"
                        className="customer-save-button"
                        onClick={updateCustomer}
                    >
                        수정 저장
                    </button>

                    {/* 저장하지 않고 거래처 목록으로 복귀 */}
                    <button
                        type="button"
                        className="customer-cancel-button"
                        onClick={() => navigate("/customers")}
                    >
                        취소
                    </button>

                </div>


            </div>

        </div>
    );
}

export default CustomerEdit;
