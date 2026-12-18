import type { AIModelConfiguration, AIProvider } from './ai.types'
import { AIProviderError } from './ai.types'

export function createSuppliedModelAdapter(_configuration: AIModelConfiguration): AIProvider {
  return {
    async generate() {
      throw new AIProviderError(`The ${_configuration.providerId}/${_configuration.modelId} adapter has not been implemented.`, 'NOT_CONFIGURED')
    },
  }
}
