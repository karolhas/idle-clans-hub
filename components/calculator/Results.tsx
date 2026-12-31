import type { ReactNode } from "react";

/** Most important numbers of a calculator, one next to another. */
export function Figures({ children }: { children: ReactNode }) {
  return <dl className="ic-figures">{children}</dl>;
}

interface FigureProps {
  label: string;
  note?: ReactNode;
  children: ReactNode;
}

export function Figure({ label, note, children }: FigureProps) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="ic-figure-sm">{children}</dd>
      {note && <dd className="ic-small ic-soft">{note}</dd>}
    </div>
  );
}

interface ResultGroupProps {
  title: string;
  /** Names of the columns with numbers, when there is more than one. */
  columns?: string[];
  note?: ReactNode;
  children: ReactNode;
}

/** Table of results that belong together. */
export function ResultGroup({
  title,
  columns,
  note,
  children,
}: ResultGroupProps) {
  return (
    <section>
      <h3 className="ic-h3 mb-1">{title}</h3>
      <table className="ic-stats ic-results">
        {columns && (
          <thead>
            <tr>
              <th scope="col">
                <span className="ic-vh">Name</span>
              </th>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>{children}</tbody>
      </table>
      {note && <p className="ic-small ic-muted mt-2">{note}</p>}
    </section>
  );
}

interface ResultRowProps {
  label: ReactNode;
  /** One for each column. */
  values: ReactNode[];
}

export function ResultRow({ label, values }: ResultRowProps) {
  return (
    <tr>
      <th scope="row">{label}</th>
      {values.map((value, index) => (
        <td key={index}>{value}</td>
      ))}
    </tr>
  );
}
