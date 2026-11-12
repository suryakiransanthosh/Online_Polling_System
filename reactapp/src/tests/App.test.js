import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App routing', () => {
  test('testRouting', () => {
    render(<App />);
    expect(screen.getByText(/Public Polls/i)).toBeInTheDocument();
    expect(screen.getByText(/Create Poll/i)).toBeInTheDocument();
  });
});
