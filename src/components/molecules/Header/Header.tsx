import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../../atoms/Text/Text';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';

interface HeaderProps {
  title: string;
  subTitle?: string;    
  rightText?: string;  
  rightIcon?: string;
  onRightPress?: () => void;
  onBack?: () => void;
  showBack?: boolean;
}

export function Header({ title, subTitle, rightText, rightIcon, onRightPress, onBack, showBack = true }: HeaderProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const bgColor = isDark ? '#1D2A3A' : '#FFFFFF'; // Matched GroupNavigator
  const titleColor = isDark ? '#F8FAFC' : '#0F172A'; 
  const subTitleColor = isDark ? '#94A3B8' : '#64748B'; 
  const iconColor = isDark ? '#F8FAFC' : '#0F172A';
  const borderColor = isDark ? '#334155' : '#F1F5F9';

  return (
    <View style={[styles.container, { backgroundColor: bgColor, borderBottomColor: borderColor, borderBottomWidth: 1 }]}>
      {/* Nút Back bên trái */}
      <View style={styles.sideContainer}>
        {showBack && (
          <TouchableOpacity onPress={onBack} style={styles.backButton} hitSlop={{top:10,bottom:10,left:10,right:10}}>
            <MaterialCommunityIcons name="arrow-left" size={28} color={iconColor} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tiêu đề ở giữa */}
      <View style={styles.centerContainer}>
        <Text style={[styles.titleText, { color: titleColor }]} numberOfLines={1}>{title}</Text>
        {subTitle && <Text style={[styles.subTitleText, { color: subTitleColor }]}>{subTitle}</Text>}
      </View>


      {/* Chữ bên phải (Balance) */}
      <View style={styles.rightSideContainer}>
        {rightText && (
          <TouchableOpacity onPress={onRightPress} style={styles.rightButton}>
            <Text style={styles.rightText}>{rightText}</Text>
          </TouchableOpacity>
        )}
        {rightIcon && (
          <TouchableOpacity onPress={onRightPress} style={styles.rightButton} hitSlop={{top: 15, bottom: 15, left: 15, right: 15}}>
             <MaterialCommunityIcons name={rightIcon as any} size={26} color={iconColor} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 56, // Standard height but allows expansion
    paddingVertical: 8, 
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    justifyContent: 'center',
    // Minimal shadow for depth
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    zIndex: 10,
  },
  sideContainer: {
    position: 'absolute',
    left: 4,
    width: 60,
    height: '100%',
    alignItems: 'flex-start',
    justifyContent: 'center',
    zIndex: 20,
  },
  rightSideContainer: {
    position: 'absolute',
    right: 4,
    height: '100%',
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 20,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 60, // Prevent overlapping with absolute buttons
  },
  backButton: {
    padding: 4,
  },
  titleText: {
    fontSize: 20,
    fontWeight: '800', // Bolder title
    letterSpacing: 0.2,
  },
  subTitleText: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 1,
    opacity: 0.9,
  },
  rightButton: {
    alignItems: 'flex-end',
    padding: 8,
  },
  rightText: {
    color: '#3b82f6',  
    fontSize: 16,
    fontWeight: '600',
  },
});
