import apiClient from './apiClient'

function extractBranchList(payload) {
  if (Array.isArray(payload)) {
    return payload
  }
  if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.data)) {
      return payload.data
    }
    if (payload.data && typeof payload.data === 'object' && Array.isArray(payload.data.data)) {
      return payload.data.data
    }
    if (Array.isArray(payload.branches)) {
      return payload.branches
    }
  }
  return []
}

function extractBranchItem(payload) {
  if (payload && typeof payload === 'object' && payload.data && !Array.isArray(payload.data)) {
    return payload.data
  }
  if (payload && typeof payload === 'object' && payload.branch && !Array.isArray(payload.branch)) {
    return payload.branch
  }
  return payload
}

export async function getBranches(options = {}) {
  const response = await apiClient.get('/branches', options)
  return extractBranchList(response)
}

export async function createBranch(payload) {
  const response = await apiClient.post('/branches', payload)
  return extractBranchItem(response)
}

export async function updateBranch(id, payload) {
  const response = await apiClient.put(`/branches/${id}`, payload)
  return extractBranchItem(response)
}

export async function deleteBranch(id) {
  return apiClient.delete(`/branches/${id}`)
}

const branchService = {
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch,
}

export default branchService
