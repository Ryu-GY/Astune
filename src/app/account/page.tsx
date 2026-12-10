import type { Metadata } from "next";
import { AccountProfileCard } from "@/components/account/AccountProfileCard";
import { AccountBirthProfiles } from "@/components/account/AccountBirthProfiles";

export const metadata: Metadata = { title: "내 정보 — Astune" };

export default function AccountPage() {
  return (
    <section className="account-page">
      <header className="collection-heading">
        <p className="eyebrow">MY ACCOUNT</p>
        <h1>내 정보</h1>
        <p>로그인된 구글 계정과 보관 중인 출생 정보를 확인하세요.</p>
      </header>

      <AccountProfileCard />

      <section className="account-birth-section">
        <header className="collection-heading">
          <p className="eyebrow">MY BIRTH DETAILS</p>
          <h2>나의 출생 정보</h2>
          <p>출생 정보를 저장하고, 별을 찾을 때 바로 불러오세요.</p>
        </header>
        <AccountBirthProfiles />
      </section>
    </section>
  );
}
