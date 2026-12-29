import { createTheme } from '@mui/material/styles';
import { colors, fonts } from './tokens';

export const theme = createTheme({
  palette: {
    primary: { main: colors.navy },
    background: { default: colors.page, paper: colors.card },
    text: { primary: colors.ink, secondary: colors.muted },
    divider: colors.line,
    success: { main: colors.completed },
    error: { main: colors['pending-po'] },
    warning: { main: colors['partial-po'] },
    info: { main: colors['pending-pr'] },
  },
  typography: { fontFamily: fonts.sans },
  breakpoints: { values: { xs: 0, sm: 640, md: 768, lg: 1024, xl: 1280 } },
  components: { MuiButtonBase: { defaultProps: { disableRipple: true } } },
});
