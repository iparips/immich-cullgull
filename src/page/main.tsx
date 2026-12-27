import { createRoot } from 'react-dom/client'
import { PageApi } from '../page-api'
import { App } from './views/app'
import './styles.css'

const root = document.getElementById('root')
if (root) createRoot(root).render(<App api={new PageApi(window.fetch.bind(window))} />)
