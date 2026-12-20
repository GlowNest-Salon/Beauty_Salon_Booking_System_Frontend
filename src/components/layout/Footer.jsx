
import React from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaTelegramPlane,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaRegClock,
} from "react-icons/fa";

const Footer = () => {
  const colors = {
    black: "#1C1C1C",
    white: "#FFFFFF",
    milkCream: "#F8F4EF",
    softCream: "#F1E7DC",
    champagneGold: "#D8BFA5",
    warmBeige: "#C5A68A",
    lightGray: "#E8E5E1",
    darkGray: "#666666",
  };

  const sectionStyle = {
    padding: "0 25px",
    marginTop: "35px",
    borderLeft: `1px solid ${colors.lightGray}`,
    minWidth: 0,
  };

  const headingStyle = {
    fontSize: "22px",
    fontWeight: "600",
    color: colors.black,
    margin: "0 0 25px",
  };

  const linkStyle = {
    color: colors.black,
    textDecoration: "none",
    fontSize: "16px",
    lineHeight: "1.6",
  };

  const listStyle = {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  };

  const contactRowStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "15px",
    overflowWrap: "anywhere",
  };

  const contactIconStyle = {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: colors.softCream,
    color: "#967B60",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    fontSize: "14px",
  };

  const socialIconStyle = {
    width: "38px",
    height: "38px",
    backgroundColor: colors.warmBeige,
    color: colors.black,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textDecoration: "none",
    fontSize: "18px",
  };

  return (
    <footer
      style={{
        width: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: colors.milkCream,
        color: colors.black,
        fontFamily: "Arial, sans-serif",
        boxSizing: "border-box",
      }}
    >
      {/* Main Footer Content */}

      <div
        style={{
          maxWidth: "1440px",
          margin: "0 auto",
          padding: "45px 6.5% 95px",
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          alignItems: "start",
          gap: "10px",
          position: "relative",
          zIndex: 2,
          boxSizing: "border-box",
        }}
      >
        {/* 1. Brand and Logo */}

        <div
          style={{
            paddingRight: "20px",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              maxWidth: "260px",
            }}
          >
            {/* Lotus Logo */}

            <svg
              viewBox="0 0 100 75"
              aria-hidden="true"
              style={{
                width: "95px",
                height: "70px",
                fill: "none",
                stroke: colors.warmBeige,
                strokeWidth: 1.8,
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }}
            >
              <path d="M50 68 Q18 32 50 5 Q82 32 50 68Z" />

              <path d="M50 68 Q10 53 15 18 Q48 19 50 68Z" />

              <path d="M50 68 Q90 53 85 18 Q52 19 50 68Z" />

              <path d="M50 68 Q12 73 3 40 Q30 30 50 68Z" />

              <path d="M50 68 Q88 73 97 40 Q70 30 50 68Z" />
            </svg>

            <h2
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "clamp(36px, 4vw, 52px)",
                fontWeight: "500",
                letterSpacing: "-2px",
                margin: "0",
                lineHeight: "1.15",
              }}
            >
              GlowNest
            </h2>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                fontSize: "11px",
                letterSpacing: "3px",
                color: "#8C7966",
                marginTop: "5px",
                whiteSpace: "nowrap",
              }}
            >
              <span
                style={{
                  width: "25px",
                  height: "1px",
                  backgroundColor: colors.champagneGold,
                }}
              />

              BEAUTY SALON

              <span
                style={{
                  width: "25px",
                  height: "1px",
                  backgroundColor: colors.champagneGold,
                }}
              />
            </div>
          </div>

          <p
            style={{
              maxWidth: "265px",
              fontSize: "15px",
              lineHeight: "1.7",
              margin: "22px 0 0",
            }}
          >
            Your trusted beauty destination for hair,
            skin, nails, and complete self-care experience.
          </p>
        </div>

        {/* 2. Quick Links */}

        <div style={sectionStyle}>
          <h3 style={headingStyle}>Quick Links</h3>

          <ul style={listStyle}>
            <li>
              <a href="/" style={linkStyle}>
                Home
              </a>
            </li>

            <li>
              <a href="/services" style={linkStyle}>
                Our Services
              </a>
            </li>

            <li>
              <a href="/appointments" style={linkStyle}>
                Book Appointment
              </a>
            </li>

            <li>
              <a href="/about-us" style={linkStyle}>
                About Us
              </a>
            </li>

            <li>
              <a href="/contact" style={linkStyle}>
                Contact
              </a>
            </li>
          </ul>
        </div>

        {/* 3. Contact Us */}

        <div style={sectionStyle}>
          <h3 style={headingStyle}>Contact Us</h3>

          <ul style={listStyle}>
            {/* Phone */}

            <li style={contactRowStyle}>
              <span style={contactIconStyle}>
                <FaPhoneAlt />
              </span>

              <a
                href="tel:+85512345678"
                style={linkStyle}
              >
                +855 12 345 678
              </a>
            </li>

            {/* Email */}

            <li style={contactRowStyle}>
              <span style={contactIconStyle}>
                <FaEnvelope />
              </span>

              <a
                href="mailto:info@glownest-salon.com"
                style={{
                  ...linkStyle,
                  fontSize: "14px",
                }}
              >
                info@glownest-salon.com
              </a>
            </li>

            {/* Address */}

            <li style={contactRowStyle}>
              <span style={contactIconStyle}>
                <FaMapMarkerAlt />
              </span>

              <span>Phnom Penh, Cambodia</span>
            </li>

            {/* Business Hours */}

            <li style={contactRowStyle}>
              <span style={contactIconStyle}>
                <FaRegClock />
              </span>

              <span>Mon – Sun: 9:00 AM – 8:00 PM</span>
            </li>
          </ul>
        </div>

        {/* 4. Follow Us */}

        <div style={sectionStyle}>
          <h3 style={headingStyle}>Follow Us</h3>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "14px",
            }}
          >
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              style={socialIconStyle}
            >
              <FaFacebookF />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              style={socialIconStyle}
            >
              <FaInstagram />
            </a>

            <a
              href="https://www.tiktok.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              style={socialIconStyle}
            >
              <FaTiktok />
            </a>

            <a
              href="https://telegram.org/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram"
              style={socialIconStyle}
            >
              <FaTelegramPlane />
            </a>
          </div>
        </div>
      </div>

      {/* Decorative Flower */}

      <svg
        viewBox="0 0 200 350"
        aria-hidden="true"
        style={{
          position: "absolute",
          right: "-20px",
          bottom: "55px",
          width: "170px",
          height: "350px",
          fill: "none",
          stroke: colors.champagneGold,
          strokeWidth: 1.3,
          opacity: 0.4,
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <path d="M190 350 Q90 220 150 10" />

        <path d="M150 75 Q75 80 30 20 Q110 25 150 75Z" />

        <path d="M135 140 Q65 145 20 90 Q95 90 135 140Z" />

        <path d="M130 210 Q70 210 35 160 Q100 155 130 210Z" />

        <path d="M150 75 Q195 35 150 10 Q125 45 150 75Z" />

        <path d="M135 140 Q200 100 185 60 Q135 85 135 140Z" />

        <path d="M140 245 Q205 205 190 155 Q135 190 140 245Z" />

        <path d="M155 310 Q100 255 80 245" />

        <path d="M80 245 Q40 245 35 220 Q65 205 80 245Z" />

        <path d="M80 245 Q45 190 70 180 Q95 195 80 245Z" />

        <path d="M80 245 Q85 190 110 205 Q120 230 80 245Z" />

        <path d="M80 245 Q110 225 125 250 Q100 275 80 245Z" />
      </svg>

      {/* Decorative Wave */}

      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "55px",
          left: 0,
          width: "100%",
          height: "110px",
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        <path
          d="M0 10
             C250 120 450 90 720 110
             C1000 130 1180 30 1440 0
             L1440 120 L0 120 Z"
          fill={colors.softCream}
        />

        <path
          d="M0 55
             C250 140 450 115 720 120
             C1000 140 1200 65 1440 35
             L1440 120 L0 120 Z"
          fill={colors.champagneGold}
          opacity="0.25"
        />
      </svg>

      {/* Copyright Section */}

      <div
        style={{
          position: "relative",
          zIndex: 3,
          backgroundColor: colors.warmBeige,
          textAlign: "center",
          padding: "18px 20px",
          boxSizing: "border-box",
        }}
      >
        <p
          style={{
            color: colors.black,
            fontSize: "14px",
            lineHeight: "1.5",
            margin: 0,
          }}
        >
          © {new Date().getFullYear()} GlowNest Beauty Salon.
          All Rights Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
