jest.mock('lodash', () => ({
  throttle: jest.fn((fn) => fn),
}));

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
  },
}));

import axios from 'axios';
import { throttledGetDataFromApi } from './index';

const mockedAxiosCreate = axios.create as jest.MockedFunction<
  typeof axios.create
>;

describe('throttledGetDataFromApi', () => {
  beforeEach(() => {
    mockedAxiosCreate.mockReset();
  });

  test('should create instance with provided base url', async () => {
    const get = jest.fn().mockResolvedValue({ data: {} });
    mockedAxiosCreate.mockReturnValue({ get } as never);

    await throttledGetDataFromApi('/posts');

    expect(mockedAxiosCreate).toHaveBeenCalledWith({
      baseURL: 'https://jsonplaceholder.typicode.com',
    });
  });

  test('should perform request to correct provided url', async () => {
    const get = jest.fn().mockResolvedValue({ data: {} });
    mockedAxiosCreate.mockReturnValue({ get } as never);

    await throttledGetDataFromApi('/users');

    expect(get).toHaveBeenCalledWith('/users');
  });

  test('should return response data', async () => {
    const data = { id: 1, title: 'Test' };
    const get = jest.fn().mockResolvedValue({ data });
    mockedAxiosCreate.mockReturnValue({ get } as never);

    await expect(throttledGetDataFromApi('/posts/1')).resolves.toEqual(data);
  });
});
