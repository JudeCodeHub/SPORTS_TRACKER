import { createElement, type ReactElement } from "react";
import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";

const APP_NAME = "Sports Tracker";

export function signInCodeEmail({ code }: { code: string }): ReactElement {
  return createElement(
    Html,
    null,
    createElement(Head),
    createElement(Preview, null, `Your sign-in code: ${code}`),
    createElement(
      Body,
      { style: { fontFamily: "sans-serif", backgroundColor: "#f6f6f6", padding: "32px 0" } },
      createElement(
        Container,
        { style: { backgroundColor: "#ffffff", padding: "32px", borderRadius: "8px" } },
        createElement(Text, { style: { fontSize: "14px", color: "#555" } }, APP_NAME),
        createElement(Heading, { style: { fontSize: "32px", letterSpacing: "4px" } }, code),
        createElement(Text, { style: { fontSize: "14px", color: "#555" } }, "Expires in 10 minutes."),
        createElement(
          Text,
          { style: { fontSize: "12px", color: "#999" } },
          "If you didn't request this code, you can safely ignore this email.",
        ),
      ),
    ),
  );
}
