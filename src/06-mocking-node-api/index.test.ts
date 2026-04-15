jest.mock('fs', () => ({
  existsSync: jest.fn(),
}));

jest.mock('fs/promises', () => ({
  readFile: jest.fn(),
}));

jest.mock('path', () => ({
  join: jest.fn(),
}));

import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { readFileAsynchronously, doStuffByTimeout, doStuffByInterval } from '.';

const mockedExistsSync = existsSync as jest.MockedFunction<typeof existsSync>;
const mockedReadFile = readFile as jest.MockedFunction<typeof readFile>;
const mockedJoin = join as jest.MockedFunction<typeof join>;

describe('doStuffByTimeout', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('should set timeout with provided callback and timeout', () => {
    const callback = jest.fn();
    const originalSetTimeout = global.setTimeout;
    const setTimeoutMock = jest.fn();

    global.setTimeout = setTimeoutMock as unknown as typeof setTimeout;

    try {
      doStuffByTimeout(callback, 1000);

      expect(setTimeoutMock).toHaveBeenCalledWith(callback, 1000);
    } finally {
      global.setTimeout = originalSetTimeout;
    }
  });

  test('should call callback only after timeout', () => {
    const callback = jest.fn();

    doStuffByTimeout(callback, 1000);

    jest.advanceTimersByTime(999);
    expect(callback).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});

describe('doStuffByInterval', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('should set interval with provided callback and timeout', () => {
    const callback = jest.fn();
    const originalSetInterval = global.setInterval;
    const setIntervalMock = jest.fn();

    global.setInterval = setIntervalMock as unknown as typeof setInterval;

    try {
      doStuffByInterval(callback, 500);

      expect(setIntervalMock).toHaveBeenCalledWith(callback, 500);
    } finally {
      global.setInterval = originalSetInterval;
    }
  });

  test('should call callback multiple times after multiple intervals', () => {
    const callback = jest.fn();

    doStuffByInterval(callback, 500);

    jest.advanceTimersByTime(1500);

    expect(callback).toHaveBeenCalledTimes(3);
  });
});

describe('readFileAsynchronously', () => {
  beforeEach(() => {
    mockedJoin.mockReset();
    mockedExistsSync.mockReset();
    mockedReadFile.mockReset();
    mockedJoin.mockReturnValue('/mock/full/path');
  });

  test('should call join with pathToFile', async () => {
    mockedExistsSync.mockReturnValue(false);

    await readFileAsynchronously('file.txt');

    expect(mockedJoin).toHaveBeenCalledWith(expect.any(String), 'file.txt');
  });

  test('should return null if file does not exist', async () => {
    mockedExistsSync.mockReturnValue(false);

    await expect(readFileAsynchronously('missing.txt')).resolves.toBeNull();
  });

  test('should return file content if file exists', async () => {
    mockedExistsSync.mockReturnValue(true);
    mockedReadFile.mockResolvedValue(Buffer.from('file content') as never);

    await expect(readFileAsynchronously('existing.txt')).resolves.toBe(
      'file content',
    );
  });
});
