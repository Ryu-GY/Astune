import { PreviewReadingForm } from "@/components/forms/PreviewReadingForm";
import { Icon, type IconName } from "@/components/ui/Icon";
const themes: { title: string; english: string; description: string; icon: IconName }[] = [
  { title: "성향", english: "YOUR NATURE", description: "타고난 기질과 성격", icon: "star" },
  { title: "연애", english: "LOVE & CONNECTION", description: "사랑할 때의 모습", icon: "heart" },
  { title: "일", english: "WORK & PURPOSE", description: "일하는 방식과 잘 맞는 자리", icon: "work" },
  { title: "재물", english: "WEALTH & BALANCE", description: "돈을 대하는 태도", icon: "coins" },
];
export function ReadingExperience({ birthProfileId }: { birthProfileId?: string }) {
  return <>
    <PreviewReadingForm birthProfileId={birthProfileId} />
    <section className="reading-themes" aria-label="별로 읽는 네 가지 이야기">{themes.map(theme => <div className="theme" key={theme.title}><div className="theme-heading"><Icon name={theme.icon} /><h2>{theme.title}</h2><span>{theme.english}</span></div><p>{theme.description}</p></div>)}</section>
    <section className="about-reading" aria-label="Astune 리딩 안내"><span className="eyebrow">A MOMENT WRITTEN IN THE STARS</span><p>태어난 순간의 하늘을 살펴보고,<br className="mobile-only" /> 나에 대한 작은 단서를 찾아보세요.</p><span>별의 위치는 천문 계산으로, 해석은 상징적 이야기로 전합니다.</span></section>
  </>;
}
