import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PollList from '../components/PollList';
import * as api from '../utils/api';

jest.mock('../utils/api');

const mockPollsPage = {
  content: [
    { id: 1, title: 'Poll 1', createdAt: new Date().toISOString(), expiresAt: new Date(Date.now()+3600*1000).toISOString() },
    { id: 2, title: 'Poll 2', createdAt: new Date().toISOString(), expiresAt: new Date(Date.now()-3600*1000).toISOString() }
  ],
  totalPages: 2,
};

describe('PollList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('testPollListRendering', async () => {
    api.getPublicPolls.mockResolvedValue(mockPollsPage);
    render(<BrowserRouter><PollList /></BrowserRouter>);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId('poll-item-1')).toBeInTheDocument();
    });
    // The following expectations can be synchronous, since waitFor above confirms DOM update
    expect(screen.getByTestId('poll-item-2')).toBeInTheDocument();
    expect(screen.getByText('Poll 1')).toBeInTheDocument();
    expect(screen.getByText('Poll 2')).toBeInTheDocument();
  });
  test('testPollListErrorState', async () => {
    api.getPublicPolls.mockRejectedValue(new Error('Failed to fetch'));
    render(<BrowserRouter><PollList /></BrowserRouter>);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/No polls available./i)).toBeInTheDocument();
    });
  });

  test('testPollListEmptyState', async () => {
    api.getPublicPolls.mockResolvedValue({ content: [], totalPages: 1 });
    render(<BrowserRouter><PollList /></BrowserRouter>);
    await waitFor(() => {
      expect(screen.getByText(/No polls available/i)).toBeInTheDocument();
    });
  });

  test('testExpiredPollLabel', async () => {
    api.getPublicPolls.mockResolvedValue(mockPollsPage);
    render(<BrowserRouter><PollList /></BrowserRouter>);
    await waitFor(() => {
      expect(screen.getByTestId('poll-item-2')).toBeInTheDocument();
    });
    expect(screen.getByText(/expired/i)).toBeInTheDocument(); // e.g., label saying "Expired"
  });

  test('testPaginationButtonsRender', async () => {
    api.getPublicPolls.mockResolvedValue(mockPollsPage);
    render(<BrowserRouter><PollList /></BrowserRouter>);
    await waitFor(() => {
      expect(screen.getByTestId('poll-item-1')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
  });

  test('testNextPageClick', async () => {
    api.getPublicPolls.mockResolvedValueOnce(mockPollsPage);
    api.getPublicPolls.mockResolvedValueOnce({
      content: [{ id: 3, title: 'Poll 3', createdAt: new Date().toISOString(), expiresAt: new Date().toISOString() }],
      totalPages: 2
    });
  
    render(<BrowserRouter><PollList /></BrowserRouter>);
  
    await waitFor(() => {
      expect(screen.getByTestId('poll-item-1')).toBeInTheDocument();
    });
  
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
  
    await waitFor(() => {
      expect(screen.getByText('Poll 3')).toBeInTheDocument();
    });
  });
  

});
