import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PollForm from '../components/PollForm';
import * as api from '../utils/api';

jest.mock('../utils/api');

const renderForm = () => render(
  <BrowserRouter>
    <PollForm />
  </BrowserRouter>
);

describe('PollForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('testPollFormRendering', () => {
    renderForm();
    expect(screen.getByTestId('title-input')).toBeInTheDocument();
    expect(screen.getByTestId('description-input')).toBeInTheDocument();
    expect(screen.getByTestId('createdBy-input')).toBeInTheDocument();
    expect(screen.getByTestId('expires-input')).toBeInTheDocument();
    expect(screen.getByTestId('isPublic-toggle')).toBeInTheDocument();
    expect(screen.getByTestId('allowAnonymous-toggle')).toBeInTheDocument();
    // Two options by default
    expect(screen.getByTestId('option-input-0')).toBeInTheDocument();
    expect(screen.getByTestId('option-input-1')).toBeInTheDocument();
  });

  test('testPollFormValidation', async () => {
    renderForm();
    // clear expiration date to force validation error
    fireEvent.change(screen.getByTestId('expires-input'), { target: { value: '' } });
    // submit empty
    fireEvent.click(screen.getByRole('button', {name: /create poll/i}));
    expect(await screen.findByTestId('title-error')).toBeInTheDocument();
    expect(await screen.findByTestId('createdBy-error')).toBeInTheDocument();
    expect(await screen.findByTestId('expiresAt-error')).toBeInTheDocument();
    expect(await screen.findByTestId('options-error')).toBeInTheDocument();
    // Add option and leave empty
    fireEvent.click(screen.getByTestId('add-option'));
    fireEvent.change(screen.getByTestId('option-input-2'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', {name: /create poll/i}));
    expect(await screen.findByTestId('options-error')).toBeInTheDocument();
    // Desc too long
    fireEvent.change(screen.getByTestId('description-input'), { target: {value:'a'.repeat(501)}});
    fireEvent.click(screen.getByRole('button', {name: /create poll/i}));
    expect(await screen.findByTestId('description-error')).toBeInTheDocument();
  });

  test('testPollFormSubmission', async () => {
    api.createPoll.mockResolvedValue({ id: 123 });
    renderForm();
    fireEvent.change(screen.getByTestId('title-input'), {target:{value:'Favorite Food'}});
    fireEvent.change(screen.getByTestId('createdBy-input'), {target:{value:'user1'}});
    fireEvent.change(screen.getByTestId('expires-input'), {target:{value: new Date(Date.now() + 1000*60*60*24).toISOString().slice(0,16)}});
    fireEvent.change(screen.getByTestId('option-input-0'), {target:{value:'Pizza'}});
    fireEvent.change(screen.getByTestId('option-input-1'), {target:{value:'Burger'}});
    // Wait to pass validation
    fireEvent.click(screen.getByRole('button', {name:/create poll/i}));
    await waitFor(()=>{
      expect(api.createPoll).toHaveBeenCalled();
    });
  });
});
