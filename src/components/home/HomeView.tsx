import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import styles from "./HomeView.module.css";

const services: { href: string; title: string; english: string; description: string; art?: string; icon: IconName; cta: string }[] = [
  { href: "/readings/preview", title: "나의 별 찾기", english: "YOUR BIRTH STAR", icon: "star", art: "Aur", cta: "별 찾기",
    description: "태어난 순간 머리 위에 있던 별과, 그 별이 들려주는 성향·연애·일·재물 이야기." },
  { href: "/compatibility", title: "별 궁합", english: "TWO STARS", icon: "heart", art: "Lyr", cta: "궁합 보기",
    description: "두 사람의 별과 전통 행성의 우호 관계로 보는 연애·친구·가족·동료 궁합." },
  { href: "/horoscope", title: "오늘의 운세", english: "TODAY'S SKY", icon: "sun", art: "Leo", cta: "운세 보기",
    description: "나의 별과 오늘 요일을 맡은 행성으로 보는 하루. 매일 바뀌어요." },
  { href: "/tonight", title: "오늘 밤 하늘", english: "TONIGHT", icon: "star", art: "Ori", cta: "별 보러 가기",
    description: "나의 별이 오늘 밤 언제, 어느 쪽 하늘에, 얼마나 높이 뜨는지 알려 드려요." },
];

const steps = [
  { title: "출생 정보 입력", text: "태어난 날짜와 시각, 도시를 입력해요. 시간을 몰라도 참고 별을 찾을 수 있어요." },
  { title: "그날의 하늘 계산", text: "천문 계산으로 그 순간 머리 위에 가장 가까이 있던 밝은 별을 찾아요." },
  { title: "별의 이야기 읽기", text: "전통 항성 점성술에서 그 별에 붙인 행성의 성질로 나를 읽어요." },
];

const gallery = [
  { hipId: 32349, star: "Sirius", constellation: "큰개자리", code: "CMa" },
  { hipId: 91262, star: "Vega", constellation: "거문고자리", code: "Lyr" },
  { hipId: 24608, star: "Capella", constellation: "마차부자리", code: "Aur" },
  { hipId: 69673, star: "Arcturus", constellation: "목동자리", code: "Boo" },
  { hipId: 65474, star: "Spica", constellation: "처녀자리", code: "Vir" },
  { hipId: 97649, star: "Altair", constellation: "독수리자리", code: "Aql" },
];

export function HomeView() {
  return <div className={styles.home}>
    <section className={styles.hero}>
      <div className={styles.heroText}>
        <div className="intro-kicker"><span>A SMALL STAR<br />A BRIGHTER YOU</span><span className="fine-rule" /></div>
        <h1>태어난 순간,<br /><span>당신의 별을 만나다.</span></h1>
        <p>당신이 태어난 그 순간, 하늘 가장 높은 곳에서 빛나던 별이 있었어요. 옛 점성가들이 그 별에 붙여 둔 이야기로 나를, 그리고 우리 사이를 읽어 봐요.</p>
        <div className={styles.ctas}>
          <Link className="button" href="/readings/preview">나의 별 찾기 <Icon name="arrow" /></Link>
          <Link className="button secondary" href="/compatibility">별 궁합 보기</Link>
        </div>
      </div>
      <div className={styles.heroArt}>
        <Image src="/images/celestial-atlas.png" alt="금빛 별이 빛나는 고전적인 천구 삽화" width={1024} height={1024} priority
          sizes="(max-width: 760px) 80vw, 460px" />
      </div>
    </section>

    <section className={styles.services} aria-label="Astune에서 할 수 있는 일">
      {services.map(service => <Link key={service.href} href={service.href} className={styles.service}>
        <div className={styles.serviceArt}>
          {service.art ? <Image src={`/images/constellations/${service.art}.webp`} alt="" width={320} height={320} sizes="200px" /> : null}
        </div>
        <span className="eyebrow">{service.english}</span>
        <h2><Icon name={service.icon} />{service.title}</h2>
        <p>{service.description}</p>
        <span className={styles.more}>{service.cta} <Icon name="arrow" /></span>
      </Link>)}
    </section>

    <section className={styles.steps} aria-labelledby="how-title">
      <span className="eyebrow">HOW IT WORKS</span>
      <h2 id="how-title">나의 별을 찾는 방법</h2>
      <ol>{steps.map((step, index) => <li key={step.title}><b>{String(index + 1).padStart(2, "0")}</b><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
    </section>

    <section className={styles.gallery} aria-labelledby="gallery-title">
      <span className="eyebrow">247 STARS</span>
      <h2 id="gallery-title">247개의 별 중 하나가 당신의 별이에요</h2>
      <ul>{gallery.map(item => <li key={item.star}><Link href={`/stars/${item.hipId}`}>
        <Image src={`/images/constellations/${item.code}.webp`} alt={`${item.constellation} 일러스트`} width={240} height={240} sizes="160px" />
        <strong>{item.star}</strong><span>{item.constellation}</span>
      </Link></li>)}</ul>
      <Link className="button secondary" href="/stars">별 도감에서 247개 모두 보기</Link>
    </section>

    <section className="about-reading" aria-label="Astune 리딩 안내">
      <span className="eyebrow">A MOMENT WRITTEN IN THE STARS</span>
      <p>태어난 순간의 하늘을 살펴보고,<br className="mobile-only" /> 나에 대한 작은 단서를 찾아보세요.</p>
      <Link className="button" href="/readings/preview">지금 나의 별 찾기</Link>
      <span>별의 위치는 천문 계산으로, 해석은 상징적 이야기로 전합니다.</span>
    </section>
  </div>;
}
