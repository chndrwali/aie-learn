"use client";

import { useState } from "react";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn, getPasswordRules, getPasswordStrength } from "@/lib/utils";

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  showToggle?: boolean;
  showStrength?: boolean;
  showRules?: boolean;
}

export const PasswordInput = ({
  className,
  showToggle = true,
  showStrength = false,
  showRules = false,
  value = "",
  onChange,
  ...props
}: PasswordInputProps) => {
  const [show, setShow] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const strength =
    showStrength && typeof value === "string"
      ? getPasswordStrength(value)
      : null;

  const rules =
    showRules && typeof value === "string" ? getPasswordRules(value) : null;

  return (
    <div className="space-y-1">
      <div className="relative">
        <Input
          {...props}
          value={value}
          onChange={onChange}
          type={show ? "text" : "password"}
          className={cn(showToggle && "pr-12", className)}
          onKeyUp={(e) => {
            setCapsLock(e.getModifierState("CapsLock"));
          }}
        />

        {showToggle && (
          <button
            type="button"
            onClick={() => setShow((p) => !p)}
            className="absolute right-0 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
          >
            {show ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {capsLock && (
        <div className="flex items-center gap-1 text-xs text-yellow-600">
          <AlertTriangle className="h-3 w-3" />
          Caps Lock aktif
        </div>
      )}

      {rules && (
        <ul className="space-y-1">
          <RuleItem valid={rules.minLength} text="Minimal 8 karakter" />
          <RuleItem
            valid={rules.uppercase}
            text="Ada huruf besar (A–Z)"
          />
          <RuleItem valid={rules.number} text="Ada angka (0–9)" />
          <RuleItem
            valid={rules.specialChar}
            text="Ada karakter khusus (!@# dan sejenisnya)"
          />
        </ul>
      )}

      {strength && value && (
        <div className="space-y-1">
          <div className="h-1 w-full rounded bg-muted overflow-hidden">
            <div
              className={cn("h-full transition-all", strength.color)}
              style={{ width: `${(strength.score / 4) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Kekuatan password:{" "}
            <span className="font-medium">{strength.label}</span>
          </p>
        </div>
      )}
    </div>
  );
};

const RuleItem = ({ valid, text }: { valid: boolean; text: string }) => (
  <li
    className={cn(
      "flex items-center gap-2 text-xs",
      valid ? "text-green-600" : "text-muted-foreground",
    )}
  >
    <span>{valid ? "✔" : "•"}</span>
    {text}
  </li>
);
