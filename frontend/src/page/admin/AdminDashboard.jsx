import React from "react";


import PasswordResetAdmin from "../../components/admin/PasswordResetAdmin";
import Profil from "../../components/Profil"

import AOS from "aos";
import "aos/dist/aos.css";

import "aos/dist/aos.css";
import {  FaUserShield,
} from "react-icons/fa";



export default function AdminDashboard() {
  
React.useEffect(() => {
    AOS.init({
      offset: 200,
      duration: 800,
      easing: "ease-in-sine",
      delay: 100,
    });
  });
  return (
    <>
    <Profil/>
    <PasswordResetAdmin/>
     {/* ═════ FOOTER ═════ */}
      <div
        className="text-center px-6 py-5 rounded-2xl text-sm flex items-center justify-center gap-2"
        style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}
      >
        <FaUserShield size={15} style={{ fill: "url(#blugreen)" }} />
        Version{" "}
        <span
          className="font-semibold"
          style={{ color: "var(--text-normal)" }}
        >
          2.4.1
        </span>
        &nbsp;— Derniere mise a jour :{" "}
        <span
          className="font-semibold"
          style={{ color: "var(--text-normal)" }}
        >
          15 mai 2026
        </span>
      </div>
   

      
    </>
  );

}