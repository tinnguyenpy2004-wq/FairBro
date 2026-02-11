import { Text, TextStyle } from 'react-native';

type Props = {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fontSize?: number;
  weight?: 'normal' | 'bold' | 'semibold';
  align?: 'left' | 'center' | 'right';
  color?: 'primary' | 'secondary' | 'danger';
  style?: TextStyle;
  className?: string;
};

const sizeMap = {
  sm: 14,
  md: 16,
  lg: 20,
  xl: 28,
};

const weightMap: Record<NonNullable<Props['weight']>, TextStyle['fontWeight']> =
  {
    normal: '400',
    semibold: '600',
    bold: '700',
  };

export default function AppText({
  children,
  size = 'md',
  fontSize,
  weight = 'normal',
  align = 'left',
  color = 'primary',
  style,
  className,
}: Props) {
  return (
    <Text
      style={[
        {
          fontSize: fontSize ?? sizeMap[size],
          fontWeight: weightMap[weight],
          textAlign: align,
          color:
            color === 'primary'
              ? '#111'
              : color === 'secondary'
              ? '#6b7280'
              : '#dc2626',
        },
        style, // ✅ merge style từ ngoài
      ]}
      className={className}
    >
      {children}
    </Text>
  );
}
