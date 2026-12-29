import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import clsx from 'clsx';

interface SpButtonProps extends ButtonBaseProps {
  primary?: boolean;
  iconOnly?: boolean;
}

export function SpButton({ primary, iconOnly, className, ...props }: SpButtonProps) {
  return <ButtonBase className={clsx('sp-btn', primary && 'primary', iconOnly && 'icon', className)} {...props} />;
}
