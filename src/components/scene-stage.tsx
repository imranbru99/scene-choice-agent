import type { ReactNode } from "react";

export function SceneStage({
  title,
  aim,
  lineA,
  lineB,
  filing,
  latestPick,
  sceneKey,
  children,
}: {
  title?: string;
  aim: string;
  lineA: string;
  lineB: string;
  filing?: string;
  latestPick?: string;
  sceneKey?: string;
  children?: ReactNode;
}) {
  return (
    <article className="split">
      <section className="col-slate">
        <p className="kicker">Aim</p>
        {title ? <p>{title}</p> : null}
        <h2 className="aim">{aim}</h2>
        {sceneKey ? <p>Stored key: {sceneKey}</p> : null}
      </section>
      <section className="col-clay">
        <p className="kicker">Two lines</p>
        <p className="line-row">
          <span className="tag">A</span>
          <span>{lineA}</span>
        </p>
        <p className="line-row">
          <span className="tag">B</span>
          <span>{lineB}</span>
        </p>
        {latestPick ? <p>Latest pick: {latestPick}</p> : null}
        {filing ? <p className="filing-line">{filing}</p> : <p className="filing-line">No filing on this scene yet.</p>}
        {children}
      </section>
    </article>
  );
}
