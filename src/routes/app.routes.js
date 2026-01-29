import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Home, User, Trophy, Library } from 'lucide-react-native';

import HomePage from '../pages/Home';
import Profile from '../pages/Profile';
import Details from '../pages/Details';
import DuoReading from '../pages/DuoReading';
import Ranking from '../pages/Ranking';
import Bookshelf from '../pages/Bookshelf';

import { theme } from '../styles/theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabRoutes() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: '#94A3B8',
                tabBarStyle: {
                    borderTopWidth: 0,
                    elevation: 0,
                    backgroundColor: '#FFF',
                    height: 60,
                    paddingBottom: 10,
                }
            }}
        >
            <Tab.Screen 
                name="HomeTab" 
                component={HomePage} 
                options={{
                    tabBarIcon: ({ color, size }) => <Home color={color} size={size} />
                }}
            />
            
            <Tab.Screen 
                name="Bookshelf" 
                component={Bookshelf} 
                options={{
                    tabBarIcon: ({ color, size }) => <Library color={color} size={size} />
                }}
            />

            <Tab.Screen 
                name="Ranking" 
                component={Ranking} 
                options={{
                    tabBarIcon: ({ color, size }) => <Trophy color={color} size={size} />
                }}
            />

            <Tab.Screen 
                name="Profile" 
                component={Profile} 
                options={{
                    tabBarIcon: ({ color, size }) => <User color={color} size={size} />
                }}
            />
        </Tab.Navigator>
    );
}

export default function AppRoutes() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={TabRoutes} />
            <Stack.Screen name="Details" component={Details} />
            <Stack.Screen name="DuoReading" component={DuoReading} />
        </Stack.Navigator>
    );
}