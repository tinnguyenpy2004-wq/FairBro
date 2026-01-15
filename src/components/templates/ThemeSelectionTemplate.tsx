import React from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { ThemeSelectionList } from '../organisms/ThemeSelectionList';

export const ThemeSelectionTemplate: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#050505" />
      <View style={styles.content}>
        <ThemeSelectionList />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505', // Màu nền tối toàn màn hình
  },
  content: {
    flex: 1,
  },
});