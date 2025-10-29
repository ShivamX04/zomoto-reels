import React from 'react'
import {BrowserRouter as Router, Route, Routes, Navigate} from 'react-router-dom'
import UserLogin from '../pages/auth/UserLogin'
import UserRegister from '../pages/auth/UserRegister'
import PartnerLogin from '../pages/auth/PartnerLogin'
import PartnerRegister from '../pages/auth/PartnerRegister'
import Home from '../pages/general/Home'
import Saved from '../pages/general/Saved'
import Partners from '../pages/general/Partners'

import BottomNav from '../components/bottomNav'
import CreateFood from '../pages/food-partner/createFood'
import Profile from '../pages/food-partner/Profile'
import ChooseRegister from '../pages/auth/ChooseRegister'

const AppRoutes = () => {
  const isAuthenticated = () => {
    return localStorage.getItem('token') !== null;
  };

  const ProtectedRoute = ({ children }) => {
    return isAuthenticated() ? children : <Navigate to="/user/login" />;
  };

  return (
    <Router>
        <Routes>
            <Route path='/register' element={<ChooseRegister/>} />
            <Route path='/user/login' element={<UserLogin />} />
            <Route path='/user/register' element={<UserRegister />} />
            <Route path='/food-partner/login' element={<PartnerLogin />} />
            <Route path='/food-partner/register' element={<PartnerRegister />} />
            <Route path='/' element={<ProtectedRoute><Home/><BottomNav/></ProtectedRoute>} />
            <Route path='/create-food' element={<ProtectedRoute><CreateFood/><BottomNav/></ProtectedRoute>} />
            <Route path='/saved' element={<ProtectedRoute><Saved/><BottomNav/></ProtectedRoute>} />
            <Route path='/partners' element={<ProtectedRoute><Partners /><BottomNav/></ProtectedRoute>} />
            <Route path='/food-partner/:id' element={<ProtectedRoute><Profile/><BottomNav/></ProtectedRoute>} />
        </Routes>
    </Router>
  )
}

export default AppRoutes
