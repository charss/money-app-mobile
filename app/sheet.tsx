import {registerSheet, SheetDefinition} from 'react-native-actions-sheet';
import ExampleSheet from '@/components/ActionSheets/ExampleSheet';
import NewTransactionSheet from '@/components/ActionSheets/NewTransactionSheet';
 
registerSheet('example-sheet', ExampleSheet);
registerSheet('new-transaction-sheet', NewTransactionSheet);
 
// We extend some of the types here to give us great intellisense
// across the app for all registered sheets.
declare module 'react-native-actions-sheet' {
  interface Sheets {
    'example-sheet': SheetDefinition;
    'new-transaction-sheet': SheetDefinition;
  }
}
 
export {};