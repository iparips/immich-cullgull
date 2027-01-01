import { createRoot } from 'react-dom/client'
import { PageApi } from '../page-api'
import { App } from './views/app'
import 'react-easy-crop/react-easy-crop.css'
import '../../shared/base.css'
import '../../shared/grid.css'
import './styles.css'

const root = document.getElementById('root')
if (root) createRoot(root).render(<App api={new PageApi(window.fetch.bind(window))} />)
