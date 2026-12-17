import styled from "styled-components/native"

import theme from "@/theme"

type NoticeProps = {
  topInset: number
}

export const Notice = styled.View<NoticeProps>`
  position: absolute;
  top: ${({ topInset }) => topInset + 236}px;
  left: 16px;
  right: 16px;
  z-index: 10;
  padding: 14px 16px;
  border-width: 1px;
  border-color: rgba(232, 244, 242, 0.18);
  border-radius: 14px;
  background-color: rgba(40, 39, 42, 0.94);
`

export const NoticeHeader = styled.View`
  flex-direction: row;
  align-items: center;
`

export const NoticeTitle = styled.Text`
  margin-left: 8px;
  color: ${theme.colors.text};
  font-size: 15px;
  font-weight: 700;
`

export const NoticeMessage = styled.Text`
  margin-top: 8px;
  color: ${theme.colors.text};
  font-size: 13px;
  line-height: 19px;
`
