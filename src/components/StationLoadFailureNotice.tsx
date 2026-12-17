import { Ionicons } from "@expo/vector-icons"

import { Palette } from "@/theme"

import {
  Notice,
  NoticeHeader,
  NoticeMessage,
  NoticeTitle,
} from "./StationLoadFailureNotice.styles"

type StationLoadFailureNoticeProps = {
  topInset: number
}

export const StationLoadFailureNotice = ({
  topInset,
}: StationLoadFailureNoticeProps) => {
  return (
    <Notice pointerEvents="none" topInset={topInset}>
      <NoticeHeader>
        <Ionicons name="warning-outline" size={19} color="#F97066" />
        <NoticeTitle>Não foi possível carregar as estações</NoticeTitle>
      </NoticeHeader>
      <NoticeMessage>
        Estamos com dificuldades para buscar os pontos de recarga. Verifique sua
        conexão e tente novamente mais tarde.
      </NoticeMessage>
    </Notice>
  )
}
