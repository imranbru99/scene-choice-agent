"use client";

import { useActionState } from "react";
import { saveProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveScene } from "@/server/scene-actions";
import type { FormState } from "@/lib/types";

function PendingNote({ pending }: { pending: boolean }) {
  return pending ? <p className="muted">Saving…</p> : null;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form className="stack-form paper" action={action}>
      <input type="hidden" name="next" value={next} />
      {state.error ? <p className="alert">{state.error}</p> : null}
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required placeholder="user@scenechoice.test" />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        Sign in
      </button>
      <PendingNote pending={pending} />
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(register, {});
  return (
    <form className="stack-form paper" action={action}>
      {state.error ? <p className="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Elise Ward" />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        Create the account
      </button>
      <PendingNote pending={pending} />
    </form>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  return (
    <form className="stack-form paper" action={action}>
      {state.error ? <p className="alert">{state.error}</p> : null}
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="field">
        <span>Name</span>
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" required />
      </label>
      <label className="field">
        <span>Subject</span>
        <input name="subject" required minLength={4} maxLength={140} placeholder="Scenes for the Friday handover" />
      </label>
      <label className="field">
        <span>Message</span>
        <textarea name="message" required minLength={12} maxLength={4000} placeholder="We need scenes about asking for a deadline." />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        Send the message
      </button>
      <PendingNote pending={pending} />
    </form>
  );
}

type OwnerOption = { id: string; name: string; email: string };

export function SceneForm({
  scene,
  owners,
  canAssign,
  from,
}: {
  scene?: {
    id: string;
    title: string;
    aim: string;
    lineA: string;
    lineB: string;
    key: string;
    ownerId: string;
  };
  owners: OwnerOption[];
  canAssign: boolean;
  from?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveScene, {});
  return (
    <form className="stack-form paper" action={action}>
      {scene ? <input type="hidden" name="id" value={scene.id} /> : null}
      {from ? <input type="hidden" name="from" value={from} /> : null}
      {state.error ? <p className="alert">{state.error}</p> : null}
      <label className="field">
        <span>Title</span>
        <input name="title" required minLength={3} maxLength={80} defaultValue={scene?.title} placeholder="Ask for the deadline" />
      </label>
      <label className="field">
        <span>Aim sentence</span>
        <textarea name="aim" required minLength={12} maxLength={240} defaultValue={scene?.aim} placeholder="Ask a colleague for the date the draft is due." />
      </label>
      <label className="field">
        <span>Line A</span>
        <textarea name="lineA" required minLength={12} maxLength={240} defaultValue={scene?.lineA} placeholder="Could you tell me the deadline for the draft?" />
      </label>
      <label className="field">
        <span>Line B</span>
        <textarea name="lineB" required minLength={12} maxLength={240} defaultValue={scene?.lineB} placeholder="The coffee machine on the third floor is being cleaned." />
      </label>
      <fieldset className="field">
        <legend>Stored key</legend>
        <div className="choice-set">
          <label>
            <input type="radio" name="key" value="A" defaultChecked={!scene || scene.key === "A"} required /> A
          </label>
          <label>
            <input type="radio" name="key" value="B" defaultChecked={scene?.key === "B"} /> B
          </label>
        </div>
      </fieldset>
      {canAssign ? (
        <label className="field">
          <span>Learner</span>
          <select name="ownerId" defaultValue={scene?.ownerId || ""}>
            <option value="">Myself</option>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <button className="btn" type="submit" disabled={pending}>
        {scene ? "Save the scene" : "Add the scene"}
      </button>
      <PendingNote pending={pending} />
    </form>
  );
}

export function ProfileForm({
  user,
}: {
  user: { name: string; phone: string; address: string; email: string };
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProfile, {});
  return (
    <form className="stack-form paper" action={action}>
      {state.error ? <p className="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" required minLength={2} maxLength={80} defaultValue={user.name} />
      </label>
      <p className="muted">Email stays {user.email}. An admin can change it from the account directory.</p>
      <label className="field">
        <span>Phone</span>
        <input name="phone" maxLength={40} defaultValue={user.phone} />
      </label>
      <label className="field">
        <span>Address</span>
        <input name="address" maxLength={160} defaultValue={user.address} />
      </label>
      <label className="field">
        <span>New password</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} placeholder="Leave blank to keep the current password" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        Save profile
      </button>
      <PendingNote pending={pending} />
    </form>
  );
}

export function UserForm({
  user,
  roles,
  actorRole,
}: {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    roleName: string;
    active: boolean;
    notifyOnScene: boolean;
  };
  roles: Array<{ id: string; name: string }>;
  actorRole: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveUser, {});
  const admin = actorRole === "ADMIN";
  return (
    <form className="stack-form paper" action={action}>
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      {state.error ? <p className="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" required minLength={2} maxLength={80} defaultValue={user?.name} />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" required defaultValue={user?.email} />
      </label>
      <label className="field">
        <span>Phone</span>
        <input name="phone" maxLength={40} defaultValue={user?.phone} />
      </label>
      <label className="field">
        <span>Address</span>
        <input name="address" maxLength={160} defaultValue={user?.address} />
      </label>
      <label className="field">
        <span>{user ? "New password" : "Password"}</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required={!user} />
      </label>
      {admin ? (
        <label className="field">
          <span>Role</span>
          <select name="roleId" defaultValue={user?.roleId || roles.find((role) => role.name === "USER")?.id} required>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p>Role: {user?.roleName || "USER"}. Staff cannot change a role.</p>
      )}
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={user ? user.active : true} />
        <span>Account is active</span>
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnScene" defaultChecked={user ? user.notifyOnScene : true} />
        <span>Send a desk notice when AIM_FILE writes a sentence</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {user ? "Save account" : "Create account"}
      </button>
      <PendingNote pending={pending} />
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  };
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(savePost, {});
  return (
    <form className="stack-form paper" action={action}>
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      {state.error ? <p className="alert">{state.error}</p> : null}
      <label className="field">
        <span>Title</span>
        <input name="title" required minLength={4} maxLength={140} defaultValue={post?.title} />
      </label>
      <label className="field">
        <span>Slug</span>
        <input name="slug" maxLength={80} defaultValue={post?.slug} placeholder="the-slate-column-holds-the-aim" />
      </label>
      <label className="field">
        <span>Excerpt</span>
        <textarea name="excerpt" required minLength={12} maxLength={280} defaultValue={post?.excerpt} />
      </label>
      <label className="field">
        <span>Author</span>
        <input name="authorName" required minLength={2} maxLength={80} defaultValue={post?.authorName} />
      </label>
      <label className="field">
        <span>Post</span>
        <textarea name="content" required minLength={40} maxLength={20000} defaultValue={post?.content} style={{ minHeight: "16rem" }} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? true} />
        <span>Published on the public journal</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        Save the post
      </button>
      <PendingNote pending={pending} />
    </form>
  );
}
