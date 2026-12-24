const addTwo = async page => {
  await page.getByRole('button', { name: 'Add' }).first().click()
  await page.getByRole('button', { name: 'Add' }).nth(1).click()
}

export const shots = [
  { name: 'Menu', path: '/' },
  { name: 'Menu, two items added', path: '/', run: addTwo },
  { name: 'Menu, desktop', path: '/', device: 'desktop', run: addTwo },
]

export async function video(page) {
  await page.goto('/')
  for (const index of [0, 1, 2]) {
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Add' }).nth(index).tap()
  }
}
