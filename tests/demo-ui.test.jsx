import React from 'react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import Demo from '../src/demo/Demo.jsx';

beforeEach(()=>{sessionStorage.clear();window.scrollTo=vi.fn();Element.prototype.scrollIntoView=vi.fn();});
afterEach(cleanup);
function go(name){fireEvent.click(within(document.querySelector('.lab-sidebar')).getByRole('button',{name,exact:true}));}
describe('interactive learning lab',()=>{
 it('walks through an inquiry, approval, payment, refund, call and post',()=>{
  render(<Demo/>);go('Meet the pets');fireEvent.click(screen.getByRole('button',{name:/Send demo inquiry/i}));go('Inquiries');
  expect(screen.getByText('taylor@example.invalid · TX')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Update Taylor Example inquiry status'),{target:{value:'approved'}});
  go('Payments');const choice=screen.getByLabelText('Approved demo inquiry');fireEvent.change(choice,{target:{value:choice.options[1].value}});fireEvent.click(screen.getByRole('button',{name:/Run payment simulation/i}));
  expect(document.querySelector('.wallet-number').textContent).toContain('$75');fireEvent.click(screen.getByRole('button',{name:'Simulate refund'}));expect(document.querySelector('.wallet-number').textContent).toContain('$0');
  go('AI receptionist');fireEvent.click(screen.getByRole('button',{name:/Start simulated call/i}));fireEvent.click(screen.getByRole('button',{name:/Ask about availability/i}));expect(screen.getByText(/available in this simulated listing database/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:/End call/}));expect(screen.getByText(/Taylor Example asked about Sunny/)).toBeTruthy();
  go('Social studio');fireEvent.click(screen.getByRole('button',{name:/Add to demo queue/i}));fireEvent.click(screen.getByRole('button',{name:/Simulate publish/i}));expect(screen.getByText('published (simulated)')).toBeTruthy();
 });
 it('rejects the New York example and reset clears the demo',()=>{
  render(<Demo/>);go('Meet the pets');fireEvent.change(screen.getByLabelText('Demo state'),{target:{value:'NY'}});fireEvent.click(screen.getByRole('button',{name:/Send demo inquiry/i}));expect(screen.getByRole('alert').textContent).toContain('New York');
  fireEvent.change(screen.getByLabelText('Demo state'),{target:{value:'TX'}});fireEvent.click(screen.getByRole('button',{name:/Send demo inquiry/i}));go('Inquiries');expect(screen.getByText('taylor@example.invalid · TX')).toBeTruthy();
  window.confirm=vi.fn(()=>true);fireEvent.click(within(document.querySelector('.lab-sidebar')).getByRole('button',{name:'Reset demo'}));go('Inquiries');expect(screen.getByText('No demo inquiries yet')).toBeTruthy();
 });
 it('keeps the call context stable when navigating and stores only local demo state',()=>{
  const fetchSpy=vi.spyOn(globalThis,'fetch');
  try {
   const view=render(<Demo/>);go('AI receptionist');fireEvent.click(screen.getByRole('button',{name:/Start simulated call/i}));
   go('Meet the pets');fireEvent.change(screen.getByLabelText('Fictional pet'),{target:{value:'mochi'}});go('AI receptionist');
   fireEvent.click(screen.getByRole('button',{name:/End call/}));expect(screen.getByText(/Taylor Example asked about Sunny/)).toBeTruthy();
   expect(fetchSpy).not.toHaveBeenCalled();view.unmount();render(<Demo/>);go('AI receptionist');expect(screen.getByText(/Taylor Example asked about Sunny/)).toBeTruthy();
  } finally {fetchSpy.mockRestore()}
 });

});
