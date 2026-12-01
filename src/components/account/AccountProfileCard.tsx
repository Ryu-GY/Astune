"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export function AccountProfileCard() {
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    setSigningOut(true);
    setError("");
    try {
      const response = await authClient.signOut();
      if (response.error) throw new Error("Sign out failed");
      window.location.assign("/account");
    } catch {
      setError("로그아웃하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setSigningOut(false);
    }
  }

  if (isPending) {
    return (
      <div className="account-profile-card loading" aria-busy="true">
        <p className="help" role="status">계정 정보를 확인하는 중이에요…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="account-profile-card unauthenticated">
        <div className="account-profile-content">
          <div className="account-profile-info">
            <div className="account-badges">
              <span className="account-provider-badge">
                <span className="google-g" aria-hidden="true">G</span> Google 계정
              </span>
            </div>
            <h2 className="account-name">로그인되어 있지 않아요</h2>
            <p className="help">Google 계정으로 로그인하면 리딩 기록과 출생 정보를 안전하게 보관할 수 있어요.</p>
          </div>
          <div className="account-profile-actions">
            <Link className="button" href="/login?next=/account">
              Google 계정으로 로그인
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const user = session.user as typeof session.user & { role?: "USER" | "ADMIN" };
  const isAdmin = user.role === "ADMIN";

  return (
    <div className="account-profile-card">
      <div className="account-profile-content">
        <div className="account-avatar-wrapper">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name || "사용자 프로필"}
              className="account-avatar"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="account-avatar placeholder" aria-hidden="true">
              {user.name ? user.name.slice(0, 1).toUpperCase() : "G"}
            </div>
          )}
        </div>

        <div className="account-profile-info">
          <div className="account-badges">
            <span className="account-provider-badge">
              <span className="google-g" aria-hidden="true">G</span> Google 계정 연결됨
            </span>
            {isAdmin && <span className="account-role-badge admin">관리자 (ADMIN)</span>}
          </div>

          <h2 className="account-name">{user.name || "이름 미설정"}</h2>
          <p className="account-email" title="로그인된 구글 이메일">{user.email}</p>
          <p className="account-meta-help">
            이 Google 계정에 출생 정보와 리딩 기록이 보관됩니다.
          </p>
        </div>

        <div className="account-profile-actions">
          {isAdmin && (
            <Link href="/admin/rule-versions" className="button secondary admin-console-btn">
              관리자 콘솔 이동 →
            </Link>
          )}
          <button
            type="button"
            className="text-button account-signout-btn"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? "로그아웃 중…" : "로그아웃"}
          </button>
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
