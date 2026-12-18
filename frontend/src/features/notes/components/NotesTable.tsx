import { Column } from 'primereact/column'
import { DataTable } from 'primereact/datatable'
import { RichText } from './RichText'

interface Props {
  head: string[]
  rows: string[][]
  caption: string
}

/** Read-only PrimeReact DataTable fed by plain string rows. */
export function NotesTable({ head, rows, caption }: Props) {
  const value = rows.map((cells) => Object.fromEntries(cells.map((c, i) => [`c${i}`, c])))
  return (
    <div className="table-wrap">
      <DataTable value={value} size="small" showGridlines stripedRows aria-label={caption}>
        {head.map((h, i) => (
          <Column key={h} header={h} body={(row: Record<string, string>) => <RichText text={row[`c${i}`]} />} />
        ))}
      </DataTable>
    </div>
  )
}
