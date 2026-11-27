import type { ButtonHTMLAttributes } from 'react'
import { buttonClasses } from './button-styles'
import type { ButtonVariant } from './button-styles'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

function Button({ variant = 'dark', className = '', ...props }: ButtonProps) {
  return <button className={buttonClasses(variant, className)} {...props} />
}

export default Button