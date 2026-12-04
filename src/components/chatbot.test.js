import React from 'react';
import { render } from '@testing-library/react';

const captured = {};
jest.mock('react-chat-widget', () => ({
  Widget: (props) => { captured.props = props; return null; },
  addResponseMessage: jest.fn(),
}));
jest.mock('react-chat-widget/lib/styles.css', () => ({}));
jest.mock('launchdarkly-react-client-sdk', () => ({ withLDConsumer: () => (C) => C }));
jest.mock('axios', () => ({ get: jest.fn() }));

const axios = require('axios');
const { addResponseMessage } = require('react-chat-widget');
const Chatbot = require('./chatbot').default;

const ld = { variation: () => 'nice' };

test('long bot reply is capped before rendering', async () => {
  const huge = `x ${' '.repeat(150000)} x  \nx`;
  axios.get.mockResolvedValue({ data: { answer: huge } });
  render(<Chatbot flags={{ showChatbot: true }} ldClient={ld} />);
  await captured.props.handleNewUserMessage('how big is the earth');
  expect(addResponseMessage).toHaveBeenLastCalledWith(huge.slice(0, 2000));
});

test('normal bot reply is unchanged', async () => {
  axios.get.mockResolvedValue({ data: { answer: 'About 12,742 km across.' } });
  render(<Chatbot flags={{ showChatbot: true }} ldClient={ld} />);
  await captured.props.handleNewUserMessage('how big is the earth');
  expect(addResponseMessage).toHaveBeenLastCalledWith('About 12,742 km across.');
});

test('non-string reply passes through as before', async () => {
  axios.get.mockResolvedValue({ data: {} });
  render(<Chatbot flags={{ showChatbot: true }} ldClient={ld} />);
  await captured.props.handleNewUserMessage('hi');
  expect(addResponseMessage).toHaveBeenLastCalledWith(undefined);
});
