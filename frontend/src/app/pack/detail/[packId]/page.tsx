// src/pack/detail/[packId]/page.tsx: 팩 상세 페이지

export default function Page() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <h1>"팩 상세 페이지"</h1>
      <div className="border rounded-xl p-5">
        <h3>Pack Detail Header - templates</h3>
        <h5>팩 썸네일 이미지</h5>
        <h5>팩 정보 영역</h5>
        <h5>팩 구매 영역</h5>
      </div>
      <div className="border rounded-xl p-5">
        <h3>Pack Detail 가운데 - templates? organisms?</h3>
        <h5>Pack Composition(팩에 포함된 카드 목록)</h5>
      </div>
      <div className="border rounded-xl p-5">
        <h3>Pack Detail footer - templates? organisms?</h3>
        <h5>Recent Purchase Section</h5>
      </div>
    </div>
  )
}