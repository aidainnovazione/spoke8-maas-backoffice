import { themeQuartz } from 'ag-grid-community';
import { ThemeType } from './theme.service';

export const agGridTheme = themeQuartz
  .withParams(
    {
      // common
      fontFamily: {
        googleFont: 'Lato',
      },
      borderColor: 'transparent',

      // header
      headerBackgroundColor: '#FFFFFF',
      headerFontSize: 12,
      headerTextColor: '#666',
      headerRowBorder: '1px solid #e3e3e3',

      // rows
      fontSize: 12,
      rowBorder: '0',
    },
    ThemeType.Light
  )
  .withParams(
    {
      // common
      fontFamily: {
        googleFont: 'Lato',
      },
      borderColor: 'transparent',

      // header
      headerBackgroundColor: '#333',
      headerFontSize: 12,
      headerTextColor: '#efefef',
      headerRowBorder: '1px solid #111',

      // rows
      fontSize: 12,
      rowBorder: '0',
      backgroundColor: '#333',
      textColor: '#efefef',
    },
    ThemeType.Dark
  );
