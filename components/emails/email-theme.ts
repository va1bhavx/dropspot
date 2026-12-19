// Email apps don't understand our oklch theme colours or CSS variables,
// so these are the same colours from app/globals.css written as hex.
export const EMAIL_COLORS = {
  background: "#f5f7fa",
  card: "#ffffff",
  border: "#dfe3e8",
  text: "#15191e",
  mutedText: "#61676e",
  primary: "#283443",
  primaryText: "#f8f9fb",
  highlight: "#eef1f5",
}

export const EMAIL_FONTS = {
  body: "'DM Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif",
  heading: "Merriweather, Georgia, 'Times New Roman', serif",
}

export const emailText = {
  margin: "0 0 16px",
  fontSize: "15px",
  lineHeight: "24px",
  color: EMAIL_COLORS.text,
}

export const emailHeading = {
  margin: "0 0 16px",
  fontFamily: EMAIL_FONTS.heading,
  fontSize: "22px",
  lineHeight: "30px",
  fontWeight: 700,
  color: EMAIL_COLORS.text,
}
