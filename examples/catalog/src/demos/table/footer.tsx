import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";

/** `TableFooter` closes the table with a muted band for a total, and `TableCaption` names the table for assistive technology. */
export default function Footer() {
  return (
    <div className="w-full max-w-md">
      <Table>
        <TableCaption>Items in the current order.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead className="text-right">Price</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Item 1</TableCell>
            <TableCell className="text-right tabular-nums">2</TableCell>
            <TableCell className="text-right tabular-nums">$20.00</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Item 2</TableCell>
            <TableCell className="text-right tabular-nums">1</TableCell>
            <TableCell className="text-right tabular-nums">$15.50</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Item 3</TableCell>
            <TableCell className="text-right tabular-nums">4</TableCell>
            <TableCell className="text-right tabular-nums">$32.00</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell className="text-right tabular-nums">$67.50</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
