import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppProviders } from '../app/AppProviders'
import { AppRoutes } from '../app/routes'

/** Renders the whole app (providers, layout, routes) at a path, without the real HashRouter. */
export function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </MemoryRouter>,
  )
}

/** Picks an option from a PrimeReact Dropdown that is labelled `label`. */
export async function pickOption(label: string, optionName: string | RegExp) {
  const input = await screen.findByLabelText(label)
  await userEvent.click(input.closest('.p-dropdown')!)
  await userEvent.click(await screen.findByRole('option', { name: optionName, hidden: true }))
}
