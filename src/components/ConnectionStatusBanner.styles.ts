import styled from "styled-components/native"

import theme from "@/theme"

type BannerProps = {
  topInset: number
  tone: "error" | "success"
}

export const Banner = styled.View<BannerProps>`
  position: absolute;
  top: ${({ topInset }) => topInset + 12}px;
  left: 16px;
  right: 16px;
  z-index: 30;
  min-height: 44px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border-radius: 14px;
  background-color: ${({ tone }) =>
    tone === "success" ? theme.colors.primary : "#B42318"};
  elevation: 14;
`

export const BannerLabel = styled.Text`
  margin-left: 8px;
  color: ${theme.colors.text};
  font-size: 14px;
  font-weight: 700;
  text-align: center;
`
