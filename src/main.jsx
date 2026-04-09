import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import 'rsuite/dist/rsuite.min.css';
import { Provider } from "react-redux"
import Store from './app/Store.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import './i18n.js'

ReactDOM.createRoot(document.getElementById('root')).render(
 
    <Provider store={Store}>
      <App />
    </Provider>

)
