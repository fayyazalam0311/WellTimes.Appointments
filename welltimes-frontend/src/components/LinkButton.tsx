import { Link } from 'react-router-dom'
import type { LinkProps } from 'react-router-dom'
import { buttonClasses } from './button-styles'
import type { ButtonVariant } from './button-styles'

type LinkButtonProps = LinkProps & {
  variant?: ButtonVariant
}

function LinkButton({ variant = 'dark', className = '', ...props }: LinkButtonProps) {
  return <Link className={buttonClasses(variant, className)} {...props} />
}

export default LinkButton