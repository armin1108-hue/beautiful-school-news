# 투명 로고 자산

- 원본: https://www.school1004.net/assets/images/brand-logo.png, 640×272.
- 최종: assets/brand-logo-transparent.png, 원본 해상도의 RGBA PNG. 외부 흰 여백과 왼쪽 글자 뒤의 빈 바탕을 투명하게 처리하고, 오른쪽 학교 글자·시계의 흰 부분은 유지합니다. 원본의 선·글자·색상을 새로 그리지 않습니다.
- 이미지 생성 스킬의 내장 image_gen 편집을 사용했습니다. 프롬프트: “background-extraction; remove white rectangular canvas and negative white space behind 아름다운; preserve original tree silhouettes, schoolhouse, Korean glyph shapes, colors, white 학교 lettering and clock; no redesign; actual alpha transparency.”
- 생성 후보에는 가장자리의 색점이 남아 최종 배포 자산으로 사용하지 않았습니다. 최종 자산은 원본 픽셀에서 흰 매트를 제거하고 가장자리 알파를 보정했습니다. Python/외부 유료 API를 사용하지 않았습니다. 원본 색상은 불투명 내부 영역에서 유지하며 시계·학교 흰 글자를 보호합니다.
- 640×272, 완전 투명 픽셀96,451개·가장자리 보정1,574개·원본 유지76,055개, 네 모서리 알파0. 화면에서 실제 PNG를 사용하며 mix-blend-mode에 의존하지 않습니다. 최종 아이보리 지면 위의 PC/모바일 렌더링을 대조합니다.
