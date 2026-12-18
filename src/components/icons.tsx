import type { ComponentProps } from "react";

// デザインに合わせた線画アイコン(Tabler Icons, MIT License)。
// lucide-react とは形が違うため、使う分だけここに置く
function Icon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export function ShovelIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M17 4l3 3" />
      <path d="M18.5 5.5l-8 8" />
      <path d="M8.276 11.284l4.44 4.44a.968 .968 0 0 1 0 1.369l-2.704 2.704a4.108 4.108 0 0 1 -5.809 -5.81l2.704 -2.703a.968 .968 0 0 1 1.37 0z" />
    </Icon>
  );
}

// Tabler Icons に合う形がないので、ShovelIcon に合わせて描いたもの
export function BucketIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M6 10a6 6 0 0 1 12 0" />
      <path d="M4 10h16" />
      <path d="M5.5 10l1.3 8.8a2 2 0 0 0 2 1.7h6.4a2 2 0 0 0 2 -1.7l1.3 -8.8" />
    </Icon>
  );
}

// Tabler Icons に合う形がないので、ShovelIcon に合わせて描いたもの
export function RakeIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <g transform="rotate(45 12 12)">
        <path d="M12 2v17" />
        <path d="M6 19v-4a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v4" />
      </g>
    </Icon>
  );
}

export function PencilIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" />
      <path d="M13.5 6.5l4 4" />
    </Icon>
  );
}

export function MessageIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M8 9h8" />
      <path d="M8 13h6" />
      <path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z" />
    </Icon>
  );
}

export function CalendarIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" />
      <path d="M16 3v4" />
      <path d="M8 3v4" />
      <path d="M4 11h16" />
    </Icon>
  );
}

export function ArrowLeftIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M5 12l14 0" />
      <path d="M5 12l6 6" />
      <path d="M5 12l6 -6" />
    </Icon>
  );
}

export function SendIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M10 14l11 -11" />
      <path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5" />
    </Icon>
  );
}

export function LinkIcon(props: ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M9 15l6 -6" />
      <path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" />
      <path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />
    </Icon>
  );
}
