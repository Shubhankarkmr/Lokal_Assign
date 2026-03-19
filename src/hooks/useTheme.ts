import { useColorScheme } from 'nativewind';
import { DARK_THEME, LIGHT_THEME } from '../constants/theme';

export const useTheme = () => {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? DARK_THEME : LIGHT_THEME;
};
