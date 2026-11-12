import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PollDetail from '../components/PollDetail';
import * as api from '../utils/api';

jest.mock('../utils/api');

const basePoll = {
  id: 1,
  title: 'Fav Color',
  description: 'Pick one',
  createdBy: 'user',
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 86400000).toISOString(),
  isPublic: true,
  allowAnonymous: false,
  options: [
    { id: 1, text: 'Red', voteCount: 0 },
    { id: 2, text: 'Blue', voteCount: 0 },
  ],
};

const renderWithRouter = (element, path = '/polls/1') => {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/polls/:pollId" element={element} />
      </Routes>
    </MemoryRouter>
  );
};

describe('PollDetail', () => {
  beforeEach(()=>{
    jest.clearAllMocks();
  });

  test('testPollDetailRendering', async () => {
    api.getPollDetails.mockResolvedValueOnce(basePoll);
    renderWithRouter(<PollDetail />);
    expect(screen.getByTestId('loading')).toBeInTheDocument();
    await screen.findByTestId('poll-detail');
    expect(screen.getByTestId('poll-detail')).toBeInTheDocument();
    expect(screen.getByText('Fav Color')).toBeInTheDocument();
    expect(screen.getByLabelText('Username *')).toBeInTheDocument();
    expect(screen.getByTestId('option-radio-1')).toBeInTheDocument();
    expect(screen.getByTestId('option-radio-2')).toBeInTheDocument();
  });

  test('testVotingProcess', async () => {
    api.getPollDetails.mockResolvedValueOnce(basePoll);
    api.voteInPoll.mockResolvedValueOnce({});
    api.getPollResults.mockResolvedValueOnce({
      id: 1,
      totalVotes: 1,
      options:[{id:1,text:'Red',voteCount:1,percentage:100},{id:2,text:'Blue',voteCount:0,percentage:0}]
    });
    renderWithRouter(<PollDetail />);
    await screen.findByTestId('poll-detail');
    fireEvent.click(screen.getByTestId('option-radio-1'));
    fireEvent.change(screen.getByLabelText('Username *'), {target:{value:'foo'}});
    fireEvent.click(screen.getByRole('button', {name:/submit vote/i}));
    await waitFor(()=>{
      expect(api.voteInPoll).toHaveBeenCalled();
    });
    await waitFor(()=>{
      expect(api.getPollResults).toHaveBeenCalled();
    });
    expect(screen.getByTestId('results-container')).toBeInTheDocument();
    expect(screen.getByText('Red')).toBeInTheDocument();
    expect(screen.getByText('100.0%')).toBeInTheDocument();
  });

  test('testResultsDisplay', async () => {
    api.getPollDetails.mockResolvedValueOnce({ ...basePoll, hasVoted: true });
    api.getPollResults.mockResolvedValueOnce({
      id: 1,
      totalVotes: 5,
      options:[{id:1,text:'Red',voteCount:2,percentage:40},{id:2,text:'Blue',voteCount:3,percentage:60}]
    });
    renderWithRouter(<PollDetail />);
    await waitFor(()=>{
      return screen.getByTestId('results-container');
    });
    expect(screen.getByText('Red')).toBeInTheDocument();
    expect(screen.getByText('Blue')).toBeInTheDocument();
    expect(screen.getByText('40.0%')).toBeInTheDocument();
    expect(screen.getByText('60.0%')).toBeInTheDocument();
    expect(screen.getByText('Total Votes:')).toBeInTheDocument();
  });
});
